<?php

declare(strict_types=1);

namespace DevOpsStudio\Http;

use DevOpsStudio\Exception\NotFoundException;

final class Router
{
    /** @var list<array{method: string, pattern: string, handler: callable, auth: bool}> */
    private array $routes = [];

    public function add(string $method, string $pattern, callable $handler, bool $auth = true): void
    {
        $this->routes[] = [
            'method' => strtoupper($method),
            'pattern' => $pattern,
            'handler' => $handler,
            'auth' => $auth,
        ];
    }

    public function match(Request $request): array
    {
        foreach ($this->routes as $route) {
            if ($route['method'] !== $request->method()) {
                continue;
            }

            $regex = preg_replace('#\{([a-zA-Z_]+)\}#', '(?P<$1>[^/]+)', $route['pattern']);
            if (!preg_match('#^' . $regex . '$#', $request->path(), $matches)) {
                continue;
            }

            $params = [];
            foreach ($matches as $key => $value) {
                if (is_string($key)) {
                    $params[$key] = $value;
                }
            }

            return [$route, $request->withParams($params)];
        }

        throw new NotFoundException('Ruta no encontrada');
    }
}
