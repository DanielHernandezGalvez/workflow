<?php

declare(strict_types=1);

namespace DevOpsStudio\Exception;

final class UnauthorizedException extends HttpException
{
    public function __construct(string $message = 'Sesión no válida')
    {
        parent::__construct($message, 401);
    }
}
