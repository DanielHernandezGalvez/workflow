<?php

declare(strict_types=1);

/**
 * Copia este archivo fuera de public_html, por ejemplo:
 * /home/usuario/config/env.php
 *
 * En local, Docker lo monta como config/env.php
 */
return [
    'app_name' => 'DevOps Studio',
    'app_env' => 'production',
    'app_url' => 'https://work.elcreadorweb.com',
    'cors_origins' => [
        'https://work.elcreadorweb.com',
        'http://localhost:4321',
    ],
    'db' => [
        'host' => '127.0.0.1',
        'port' => 3306,
        'name' => 'u815742781_devops',
        'user' => 'u815742781_devops',
        'pass' => 'cambia-esta-clave',
        'charset' => 'utf8mb4',
    ],
    'session' => [
        'cookie' => 'devops_session',
        'lifetime_hours' => 12,
        'secure' => true,
        'same_site' => 'None',
    ],
    'vault_key' => 'cambia-esta-llave-maestra-de-32-bytes!!',
    'reminder_email' => '',
];
