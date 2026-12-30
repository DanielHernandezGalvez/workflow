<?php

declare(strict_types=1);

namespace DevOpsStudio\Support;

final class Clock
{
    public function now(): string
    {
        return date('Y-m-d H:i:s');
    }

    public function timestamp(): int
    {
        return time();
    }

    public function plusHours(int $hours): string
    {
        return date('Y-m-d H:i:s', time() + ($hours * 3600));
    }

    public function plusMinutes(int $minutes): string
    {
        return date('Y-m-d H:i:s', time() + ($minutes * 60));
    }
}
