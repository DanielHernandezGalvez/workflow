<?php

declare(strict_types=1);

namespace DevOpsStudio;

use DevOpsStudio\Auth\PasswordHasher;
use DevOpsStudio\Auth\Totp;
use DevOpsStudio\Config\Config;
use DevOpsStudio\Controller\AuthController;
use DevOpsStudio\Controller\ClientController;
use DevOpsStudio\Controller\OpsController;
use DevOpsStudio\Controller\WorkController;
use DevOpsStudio\Crypto\SecretBox;
use DevOpsStudio\Database\Connection;
use DevOpsStudio\Exception\HttpException;
use DevOpsStudio\Http\Cors;
use DevOpsStudio\Http\Request;
use DevOpsStudio\Http\Response;
use DevOpsStudio\Http\Router;
use DevOpsStudio\Repository\CatalogRepository;
use DevOpsStudio\Repository\ClientRepository;
use DevOpsStudio\Repository\CredentialRepository;
use DevOpsStudio\Repository\SessionRepository;
use DevOpsStudio\Repository\TimeRepository;
use DevOpsStudio\Repository\UserRepository;
use DevOpsStudio\Repository\WorkRepository;
use DevOpsStudio\Service\AuthService;
use DevOpsStudio\Service\ClientService;
use DevOpsStudio\Service\OpsService;
use DevOpsStudio\Service\WorkService;
use DevOpsStudio\Support\Clock;
use DevOpsStudio\Support\Token;
use DevOpsStudio\Support\Validator;
use Throwable;

final class Application
{
    private Container $container;
    private Router $router;

    public function __construct(?Config $config = null)
    {
        $this->container = new Container();
        $this->router = new Router();
        $this->register($config ?? Config::load());
        $this->routes();
    }

    public function run(?Request $request = null): void
    {
        $this->handle($request ?? Request::fromGlobals())->send();
    }

    public function handle(Request $request): Response
    {
        $cors = new Cors($this->container->get(Config::class));

        if ($request->method() === 'OPTIONS') {
            return $cors->apply(Response::json(['ok' => true]), $request);
        }

        try {
            [$route, $matched] = $this->router->match($request);
            if ($route['auth']) {
                $cookie = $matched->cookie($this->container->get(Config::class)->string('session.cookie', 'devops_session'));
                $userId = $this->container->get(AuthService::class)->userIdFromCookie($cookie);
                $matched = $matched->withUserId($userId);
            }

            $handler = $route['handler'];
            return $cors->apply($handler($matched), $matched);
        } catch (HttpException $exception) {
            return $cors->apply(Response::error($exception->getMessage(), $exception->status()), $request);
        } catch (Throwable $exception) {
            $message = $this->container->get(Config::class)->string('app_env') === 'local'
                ? $exception->getMessage()
                : 'Error interno';
            return $cors->apply(Response::error($message, 500), $request);
        }
    }

    private function register(Config $config): void
    {
        $c = $this->container;
        $c->set(Config::class, fn () => $config);
        $c->set(Connection::class, fn (Container $c) => new Connection($c->get(Config::class)));
        $c->set(SecretBox::class, fn (Container $c) => new SecretBox($c->get(Config::class)));
        $c->set(Totp::class, fn () => new Totp());
        $c->set(PasswordHasher::class, fn () => new PasswordHasher());
        $c->set(Token::class, fn () => new Token());
        $c->set(Clock::class, fn () => new Clock());
        $c->set(Validator::class, fn () => new Validator());
        $c->set(UserRepository::class, fn (Container $c) => new UserRepository($c->get(Connection::class)));
        $c->set(SessionRepository::class, fn (Container $c) => new SessionRepository($c->get(Connection::class)));
        $c->set(ClientRepository::class, fn (Container $c) => new ClientRepository($c->get(Connection::class)));
        $c->set(CredentialRepository::class, fn (Container $c) => new CredentialRepository($c->get(Connection::class)));
        $c->set(WorkRepository::class, fn (Container $c) => new WorkRepository($c->get(Connection::class)));
        $c->set(TimeRepository::class, fn (Container $c) => new TimeRepository($c->get(Connection::class)));
        $c->set(CatalogRepository::class, fn (Container $c) => new CatalogRepository($c->get(Connection::class)));
        $c->set(AuthService::class, fn (Container $c) => new AuthService(
            $c->get(UserRepository::class),
            $c->get(SessionRepository::class),
            $c->get(PasswordHasher::class),
            $c->get(Totp::class),
            $c->get(SecretBox::class),
            $c->get(Token::class),
            $c->get(Clock::class),
            $c->get(Validator::class),
            $c->get(Config::class),
        ));
        $c->set(ClientService::class, fn (Container $c) => new ClientService(
            $c->get(ClientRepository::class),
            $c->get(CredentialRepository::class),
            $c->get(CatalogRepository::class),
            $c->get(WorkRepository::class),
            $c->get(SecretBox::class),
            $c->get(Validator::class),
            $c->get(AuthService::class),
        ));
        $c->set(WorkService::class, fn (Container $c) => new WorkService(
            $c->get(WorkRepository::class),
            $c->get(TimeRepository::class),
            $c->get(Clock::class),
            $c->get(Validator::class),
        ));
        $c->set(OpsService::class, fn (Container $c) => new OpsService(
            $c->get(CatalogRepository::class),
            $c->get(TimeRepository::class),
            $c->get(WorkRepository::class),
            $c->get(Validator::class),
            $c->get(WorkService::class),
        ));
        $c->set(AuthController::class, fn (Container $c) => new AuthController($c->get(AuthService::class), $c->get(Config::class)));
        $c->set(ClientController::class, fn (Container $c) => new ClientController($c->get(ClientService::class)));
        $c->set(WorkController::class, fn (Container $c) => new WorkController($c->get(WorkService::class)));
        $c->set(OpsController::class, fn (Container $c) => new OpsController($c->get(OpsService::class), $c->get(Connection::class)));
    }

    private function routes(): void
    {
        $auth = fn () => $this->container->get(AuthController::class);
        $clients = fn () => $this->container->get(ClientController::class);
        $work = fn () => $this->container->get(WorkController::class);
        $ops = fn () => $this->container->get(OpsController::class);

        $this->router->add('GET', '/auth/status', fn () => $auth()->status(), false);
        $this->router->add('POST', '/auth/setup', fn (Request $r) => $auth()->setup($r), false);
        $this->router->add('POST', '/auth/setup/confirm', fn (Request $r) => $auth()->confirmSetup($r), false);
        $this->router->add('POST', '/auth/login', fn (Request $r) => $auth()->login($r), false);
        $this->router->add('POST', '/auth/logout', fn (Request $r) => $auth()->logout($r));
        $this->router->add('GET', '/auth/me', fn (Request $r) => $auth()->me($r));
        $this->router->add('POST', '/auth/reauth', fn (Request $r) => $auth()->reauth($r));

        $this->router->add('GET', '/clients', fn (Request $r) => $clients()->index($r));
        $this->router->add('POST', '/clients', fn (Request $r) => $clients()->store($r));
        $this->router->add('GET', '/clients/{id}', fn (Request $r) => $clients()->show($r));
        $this->router->add('PATCH', '/clients/{id}', fn (Request $r) => $clients()->update($r));
        $this->router->add('DELETE', '/clients/{id}', fn (Request $r) => $clients()->destroy($r));
        $this->router->add('GET', '/clients/{id}/credentials', fn (Request $r) => $clients()->credentials($r));
        $this->router->add('POST', '/clients/{id}/credentials', fn (Request $r) => $clients()->storeCredential($r));
        $this->router->add('POST', '/clients/{id}/resources', fn (Request $r) => $clients()->storeResource($r));
        $this->router->add('GET', '/credentials/{id}/reveal', fn (Request $r) => $clients()->reveal($r));
        $this->router->add('PATCH', '/credentials/{id}', fn (Request $r) => $clients()->updateCredential($r));
        $this->router->add('DELETE', '/credentials/{id}', fn (Request $r) => $clients()->destroyCredential($r));

        $this->router->add('GET', '/clients/{id}/projects', fn (Request $r) => $work()->projects($r));
        $this->router->add('POST', '/projects', fn (Request $r) => $work()->storeProject($r));
        $this->router->add('GET', '/tasks', fn (Request $r) => $work()->tasks($r));
        $this->router->add('POST', '/tasks', fn (Request $r) => $work()->storeTask($r));
        $this->router->add('PATCH', '/tasks/{id}', fn (Request $r) => $work()->updateTask($r));
        $this->router->add('GET', '/time/active', fn () => $work()->active());
        $this->router->add('POST', '/time/start', fn (Request $r) => $work()->start($r));
        $this->router->add('POST', '/time/stop', fn () => $work()->stop());
        $this->router->add('GET', '/time/entries', fn (Request $r) => $work()->entries($r));
        $this->router->add('POST', '/time/manual', fn (Request $r) => $work()->manual($r));
        $this->router->add('PATCH', '/time/entries/{id}', fn (Request $r) => $work()->updateEntry($r));
        $this->router->add('GET', '/reports/estimates', fn () => $work()->estimates());
        $this->router->add('GET', '/categories', fn () => $work()->categories());
        $this->router->add('POST', '/categories', fn (Request $r) => $work()->storeCategory($r));

        $this->router->add('GET', '/dashboard', fn () => $ops()->dashboard());
        $this->router->add('GET', '/events', fn (Request $r) => $ops()->events($r));
        $this->router->add('POST', '/events', fn (Request $r) => $ops()->storeEvent($r));
        $this->router->add('PATCH', '/events/{id}', fn (Request $r) => $ops()->updateEvent($r));
        $this->router->add('DELETE', '/events/{id}', fn (Request $r) => $ops()->destroyEvent($r));
        $this->router->add('GET', '/notes', fn (Request $r) => $ops()->notes($r));
        $this->router->add('POST', '/notes', fn (Request $r) => $ops()->storeNote($r));
        $this->router->add('PATCH', '/notes/{id}', fn (Request $r) => $ops()->updateNote($r));
        $this->router->add('POST', '/notes/{id}/convert', fn (Request $r) => $ops()->convertNote($r));
        $this->router->add('GET', '/search', fn (Request $r) => $ops()->search($r));
        $this->router->add('GET', '/settings', fn () => $ops()->settings());
        $this->router->add('PATCH', '/settings', fn (Request $r) => $ops()->updateSettings($r));
        $this->router->add('GET', '/settings/export', fn () => $ops()->export());
    }
}
