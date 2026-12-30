<?php

declare(strict_types=1);

namespace DevOpsStudio\Controller;

use DevOpsStudio\Config\Config;
use DevOpsStudio\Http\Request;
use DevOpsStudio\Http\Response;
use DevOpsStudio\Service\AuthService;

final class AuthController
{
    public function __construct(private AuthService $auth, private Config $config)
    {
    }

    public function status(): Response
    {
        return Response::json(['ok' => true, 'needs_setup' => $this->auth->needsSetup()]);
    }

    public function setup(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->auth->setup($request->all())], 201);
    }

    public function confirmSetup(Request $request): Response
    {
        $this->auth->confirmSetup((int) $request->input('user_id'), (string) $request->input('totp', ''));
        return Response::json(['ok' => true]);
    }

    public function login(Request $request): Response
    {
        $result = $this->auth->login($request->all());
        return Response::json(['ok' => true, 'user' => $result['user']])
            ->withCookie($this->auth->cookie($result['token']));
    }

    public function logout(Request $request): Response
    {
        $this->auth->logout($request->cookie($this->config->string('session.cookie', 'devops_session')));
        return Response::json(['ok' => true])->withCookie($this->auth->cookie('', true));
    }

    public function me(Request $request): Response
    {
        return Response::json(['ok' => true, 'user' => $this->auth->me((int) $request->userId())]);
    }

    public function reauth(Request $request): Response
    {
        $token = $this->auth->reauth((int) $request->userId(), $request->all());
        return Response::json(['ok' => true, 'vault_token' => $token]);
    }
}
