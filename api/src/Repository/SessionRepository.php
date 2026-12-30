<?php

declare(strict_types=1);

namespace DevOpsStudio\Repository;

use DevOpsStudio\Database\Connection;

final class SessionRepository
{
    public function __construct(private Connection $db)
    {
    }

    public function create(int $userId, string $tokenHash, string $expiresAt, string $now): void
    {
        $this->db->execute(
            'INSERT INTO sessions (user_id, token_hash, expires_at, last_seen_at) VALUES (:user_id, :token_hash, :expires_at, :last_seen_at)',
            [
                'user_id' => $userId,
                'token_hash' => $tokenHash,
                'expires_at' => $expiresAt,
                'last_seen_at' => $now,
            ]
        );
    }

    public function findValid(string $tokenHash, string $now): ?array
    {
        return $this->db->fetch(
            'SELECT * FROM sessions WHERE token_hash = :token_hash AND expires_at > :now LIMIT 1',
            ['token_hash' => $tokenHash, 'now' => $now]
        );
    }

    public function touch(int $id, string $now): void
    {
        $this->db->execute('UPDATE sessions SET last_seen_at = :now WHERE id = :id', ['now' => $now, 'id' => $id]);
    }

    public function deleteByHash(string $tokenHash): void
    {
        $this->db->execute('DELETE FROM sessions WHERE token_hash = :token_hash', ['token_hash' => $tokenHash]);
    }

    public function createVaultUnlock(int $userId, string $tokenHash, string $expiresAt): void
    {
        $this->db->execute('DELETE FROM vault_unlocks WHERE user_id = :user_id', ['user_id' => $userId]);
        $this->db->execute(
            'INSERT INTO vault_unlocks (user_id, token_hash, expires_at) VALUES (:user_id, :token_hash, :expires_at)',
            ['user_id' => $userId, 'token_hash' => $tokenHash, 'expires_at' => $expiresAt]
        );
    }

    public function findValidVaultUnlock(int $userId, string $tokenHash, string $now): ?array
    {
        return $this->db->fetch(
            'SELECT * FROM vault_unlocks WHERE user_id = :user_id AND token_hash = :token_hash AND expires_at > :now LIMIT 1',
            ['user_id' => $userId, 'token_hash' => $tokenHash, 'now' => $now]
        );
    }
}
