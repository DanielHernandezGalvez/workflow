<?php

declare(strict_types=1);

require dirname(__DIR__) . '/api/src/Autoload.php';

use DevOpsStudio\Config\Config;
use DevOpsStudio\Database\Connection;
use DevOpsStudio\Repository\CatalogRepository;

$config = Config::load();
$db = new Connection($config);
$catalog = new CatalogRepository($db);
$settings = $catalog->settings();
$days = (int) ($settings['alert_preventive_days'] ?? 30);
$events = $catalog->upcoming($days);
$email = $settings['reminder_email'] ?: $config->string('reminder_email');

$lines = [];
foreach ($events as $event) {
    $due = strtotime((string) $event['due_at']);
    $delta = (int) floor(($due - time()) / 86400);
    $level = 'preventivo';
    if ($delta < 0) {
        $level = 'vencido';
    } elseif ($delta <= (int) $settings['alert_critical_days']) {
        $level = 'critico';
    } elseif ($delta <= (int) $settings['alert_warning_days']) {
        $level = 'ambar';
    }
    $lines[] = sprintf('[%s] %s · %s · %s', $level, $event['title'], $event['due_at'], $event['company'] ?? 'Sin cliente');
}

$body = $lines === [] ? 'Sin vencimientos en la ventana de alerta.' : implode(PHP_EOL, $lines);
$logFile = dirname(__DIR__) . '/cron/last-run.log';
file_put_contents($logFile, date('c') . PHP_EOL . $body . PHP_EOL);

if ($email !== '' && $lines !== []) {
    @mail($email, 'DevOps Studio: renovaciones próximas', $body);
}

echo $body . PHP_EOL;
