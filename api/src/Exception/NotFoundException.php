<?php

declare(strict_types=1);

namespace DevOpsStudio\Exception;

final class NotFoundException extends HttpException
{
    public function __construct(string $message = 'No encontrado')
    {
        parent::__construct($message, 404);
    }
}
