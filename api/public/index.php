<?php

declare(strict_types=1);

require dirname(__DIR__) . '/src/Autoload.php';

use DevOpsStudio\Application;

$app = new Application();
$app->run();
