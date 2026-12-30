<?php

declare(strict_types=1);

namespace DevOpsStudio\Repository;

use DevOpsStudio\Database\Connection;
use DevOpsStudio\Domain\User;

final class UserRepository
{
    public function __construct(private Connection $db)
    {
    }

    public function count(): int
    {
        $row = $this->db->fetch('SELECT COUNT(*) AS total FROM users');
        return (int) ($row['total'] ?? 0);
    }

    public function findByEmail(string $email): ?User
    {
        $row = $this->db->fetch('SELECT * FROM users WHERE email = :email LIMIT 1', ['email' => $email]);
        return $row ? User::fromRow($row) : null;
    }

    public function findById(int $id): ?User
    {
        $row = $this->db->fetch('SELECT * FROM users WHERE id = :id LIMIT 1', ['id' => $id]);
        return $row ? User::fromRow($row) : null;
    }

    public function create(string $name, string $email, string $passwordHash): int
    {
        $this->db->execute(
            'INSERT INTO users (name, email, password_hash) VALUES (:name, :email, :password_hash)',
            ['name' => $name, 'email' => $email, 'password_hash' => $passwordHash]
        );
        return $this->db->lastInsertId();
    }

    public function saveTotp(int $userId, string $secretEnc, string $nonce, bool $enabled): void
    {
        $this->db->execute(
            'UPDATE users SET totp_secret_enc = :secret, totp_nonce = :nonce, totp_enabled = :enabled WHERE id = :id',
            [
                'secret' => $secretEnc,
                'nonce' => $nonce,
                'enabled' => $enabled ? 1 : 0,
                'id' => $userId,
            ]
        );
    }

    public function storeRecoveryCodes(int $userId, array $hashes): void
    {
        $this->db->execute('DELETE FROM recovery_codes WHERE user_id = :id', ['id' => $userId]);
        foreach ($hashes as $hash) {
            $this->db->execute(
                'INSERT INTO recovery_codes (user_id, code_hash) VALUES (:user_id, :code_hash)',
                ['user_id' => $userId, 'code_hash' => $hash]
            );
        }
    }

    public function consumeRecoveryCode(int $userId, string $code, callable $verifier): bool
    {
        $rows = $this->db->fetchAll(
            'SELECT id, code_hash FROM recovery_codes WHERE user_id = :id AND used_at IS NULL',
            ['id' => $userId]
        );

        foreach ($rows as $row) {
            if ($verifier($code, (string) $row['code_hash'])) {
                $this->db->execute(
                    'UPDATE recovery_codes SET used_at = NOW() WHERE id = :id',
                    ['id' => $row['id']]
                );
                return true;
            }
        }

        return false;
    }
}
