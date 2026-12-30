<?php

declare(strict_types=1);

namespace DevOpsStudio\Crypto;

use DevOpsStudio\Config\Config;
use RuntimeException;

final class SecretBox
{
    private string $key;

    public function __construct(Config $config)
    {
        if (!function_exists('sodium_crypto_secretbox')) {
            throw new RuntimeException('La extensión sodium es obligatoria');
        }

        $raw = $config->string('vault_key');
        $this->key = sodium_crypto_generichash($raw, '', SODIUM_CRYPTO_SECRETBOX_KEYBYTES);
    }

    /** @return array{cipher: string, nonce: string} */
    public function encrypt(string $plain): array
    {
        $nonce = random_bytes(SODIUM_CRYPTO_SECRETBOX_NONCEBYTES);
        $cipher = sodium_crypto_secretbox($plain, $nonce, $this->key);
        return ['cipher' => $cipher, 'nonce' => $nonce];
    }

    public function decrypt(string $cipher, string $nonce): string
    {
        $plain = sodium_crypto_secretbox_open($cipher, $nonce, $this->key);
        if ($plain === false) {
            throw new RuntimeException('No se pudo descifrar el secreto');
        }

        return $plain;
    }

    public function rotate(string $cipher, string $nonce, self $next): array
    {
        return $next->encrypt($this->decrypt($cipher, $nonce));
    }
}
