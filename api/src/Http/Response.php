<?php

declare(strict_types=1);

namespace DevOpsStudio\Http;

class Response
{
    /** @param array<string, string> $headers */
    public function __construct(
        private mixed $body = null,
        private int $status = 200,
        private array $headers = [],
    ) {
    }

    public static function json(mixed $data, int $status = 200): self
    {
        return new self($data, $status, ['Content-Type' => 'application/json; charset=utf-8']);
    }

    public static function error(string $message, int $status = 400, array $extra = []): self
    {
        return self::json(['ok' => false, 'error' => $message] + $extra, $status);
    }

    public function withHeader(string $name, string $value): self
    {
        $clone = clone $this;
        $clone->headers[$name] = $value;
        return $clone;
    }

    public function withCookie(string $cookie): self
    {
        $clone = clone $this;
        $clone->headers['Set-Cookie'] = $cookie;
        return $clone;
    }

    public function send(): void
    {
        http_response_code($this->status);
        foreach ($this->headers as $name => $value) {
            header("{$name}: {$value}", $name !== 'Set-Cookie');
        }

        if ($this->body === null) {
            return;
        }

        if (is_string($this->body)) {
            echo $this->body;
            return;
        }

        echo json_encode($this->body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}
