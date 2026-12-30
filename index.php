<?php

declare(strict_types=1);

require __DIR__ . '/api/src/Autoload.php';

use DevOpsStudio\Application;

$app = new Application();
$app->run();
