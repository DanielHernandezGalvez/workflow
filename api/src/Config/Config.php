<?php

declare(strict_types=1);

namespace DevOpsStudio\Config;

use RuntimeException;

final class Config
{
    /** @param array<string, mixed> $values */
    public function __construct(private array $values)
    {
    }

    public static function load(?string $path = null): self
    {
        $home = getenv('HOME') ?: (string) ($_SERVER['HOME'] ?? '');
        $documentRoot = (string) ($_SERVER['DOCUMENT_ROOT'] ?? '');
        $accountHome = $documentRoot !== '' ? dirname($documentRoot, 4) : '';
        $candidates = array_filter([
            $path,
            getenv('DEVOPS_ENV_FILE') ?: null,
            dirname(__DIR__, 3) . '/config/env.php',
            dirname(__DIR__, 4) . '/config/env.php',
            $home !== '' ? $home . '/config/env.php' : null,
            $home !== '' ? $home . '/env.php' : null,
            $accountHome !== '' ? $accountHome . '/config/env.php' : null,
            $accountHome !== '' ? $accountHome . '/env.php' : null,
        ]);

        foreach ($candidates as $candidate) {
            if (is_string($candidate) && is_file($candidate)) {
                /** @var array<string, mixed> $values */
                $values = require $candidate;
                return new self($values);
            }
        }

        throw new RuntimeException('No se encontró config/env.php');
    }

    public function get(string $key, mixed $default = null): mixed
    {
        $segments = explode('.', $key);
        $value = $this->values;
        foreach ($segments as $segment) {
            if (!is_array($value) || !array_key_exists($segment, $value)) {
                return $default;
            }
            $value = $value[$segment];
        }

        return $value;
    }

    public function string(string $key, string $default = ''): string
    {
        $value = $this->get($key, $default);
        return is_scalar($value) ? (string) $value : $default;
    }

    public function bool(string $key, bool $default = false): bool
    {
        return (bool) $this->get($key, $default);
    }

    public function int(string $key, int $default = 0): int
    {
        return (int) $this->get($key, $default);
    }
}
