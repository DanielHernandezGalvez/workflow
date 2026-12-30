<?php

declare(strict_types=1);

namespace DevOpsStudio\Support;

final class Token
{
    public function generate(int $bytes = 32): string
    {
        return bin2hex(random_bytes($bytes));
    }

    public function hash(string $token): string
    {
        return hash('sha256', $token);
    }

    /** @return list<string> */
    public function recoveryCodes(int $count = 8): array
    {
        $codes = [];
        for ($i = 0; $i < $count; $i++) {
            $codes[] = strtoupper(bin2hex(random_bytes(4)));
        }
        return $codes;
    }
}
