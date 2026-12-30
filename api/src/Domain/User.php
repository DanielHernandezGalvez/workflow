<?php

declare(strict_types=1);

namespace DevOpsStudio\Domain;

final class User
{
    public function __construct(
        public readonly int $id,
        public readonly string $name,
        public readonly string $email,
        public readonly string $passwordHash,
        public readonly ?string $totpSecretEnc,
        public readonly ?string $totpNonce,
        public readonly bool $totpEnabled,
    ) {
    }

    /** @param array<string, mixed> $row */
    public static function fromRow(array $row): self
    {
        return new self(
            (int) $row['id'],
            (string) $row['name'],
            (string) $row['email'],
            (string) $row['password_hash'],
            $row['totp_secret_enc'] !== null ? (string) $row['totp_secret_enc'] : null,
            $row['totp_nonce'] !== null ? (string) $row['totp_nonce'] : null,
            (bool) $row['totp_enabled'],
        );
    }

    /** @return array<string, mixed> */
    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'totp_enabled' => $this->totpEnabled,
        ];
    }
}
