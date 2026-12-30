<?php

declare(strict_types=1);

namespace DevOpsStudio\Http;

use DevOpsStudio\Config\Config;

final class Cors
{
    public function __construct(private Config $config)
    {
    }

    public function apply(Response $response, Request $request): Response
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $allowed = $this->config->get('cors_origins', []);
        if (!is_array($allowed) || $origin === '' || !in_array($origin, $allowed, true)) {
            return $response;
        }

        return $response
            ->withHeader('Access-Control-Allow-Origin', $origin)
            ->withHeader('Access-Control-Allow-Credentials', 'true')
            ->withHeader('Access-Control-Allow-Headers', 'Content-Type')
            ->withHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
            ->withHeader('Vary', 'Origin');
    }
}
