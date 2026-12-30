<?php

declare(strict_types=1);

namespace DevOpsStudio\Support;

use DevOpsStudio\Exception\ValidationException;

final class Validator
{
    public function required(mixed $value, string $field): string
    {
        $text = is_scalar($value) ? trim((string) $value) : '';
        if ($text === '') {
            throw new ValidationException("El campo {$field} es obligatorio");
        }
        return $text;
    }

    public function email(mixed $value): string
    {
        $email = $this->required($value, 'correo');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new ValidationException('El correo no es válido');
        }
        return $email;
    }

    /** @param list<string> $allowed */
    public function enum(mixed $value, array $allowed, string $field): string
    {
        $text = $this->required($value, $field);
        if (!in_array($text, $allowed, true)) {
            throw new ValidationException("El campo {$field} no es válido");
        }
        return $text;
    }
}
