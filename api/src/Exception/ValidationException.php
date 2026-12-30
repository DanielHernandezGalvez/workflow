<?php

declare(strict_types=1);

namespace DevOpsStudio\Exception;

final class ValidationException extends HttpException
{
    public function __construct(string $message)
    {
        parent::__construct($message, 422);
    }
}
