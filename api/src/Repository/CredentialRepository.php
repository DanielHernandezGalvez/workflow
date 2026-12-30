<?php

declare(strict_types=1);

namespace DevOpsStudio\Repository;

use DevOpsStudio\Database\Connection;

final class CredentialRepository
{
    public function __construct(private Connection $db)
    {
    }

    public function listByClient(int $clientId): array
    {
        return $this->db->fetchAll(
            'SELECT id, client_id, label, username, url, last_accessed_at, created_at
             FROM client_credentials WHERE client_id = :client_id ORDER BY label',
            ['client_id' => $clientId]
        );
    }

    public function find(int $id): ?array
    {
        return $this->db->fetch('SELECT * FROM client_credentials WHERE id = :id', ['id' => $id]);
    }

    public function create(int $clientId, string $label, ?string $username, ?string $url, string $cipher, string $nonce): int
    {
        $this->db->execute(
            'INSERT INTO client_credentials (client_id, label, username, url, secret_enc, nonce)
             VALUES (:client_id, :label, :username, :url, :secret_enc, :nonce)',
            [
                'client_id' => $clientId,
                'label' => $label,
                'username' => $username,
                'url' => $url,
                'secret_enc' => $cipher,
                'nonce' => $nonce,
            ]
        );
        return $this->db->lastInsertId();
    }

    public function update(int $id, string $label, ?string $username, ?string $url, ?string $cipher, ?string $nonce): void
    {
        if ($cipher !== null && $nonce !== null) {
            $this->db->execute(
                'UPDATE client_credentials SET label = :label, username = :username, url = :url, secret_enc = :secret_enc, nonce = :nonce WHERE id = :id',
                ['label' => $label, 'username' => $username, 'url' => $url, 'secret_enc' => $cipher, 'nonce' => $nonce, 'id' => $id]
            );
            return;
        }

        $this->db->execute(
            'UPDATE client_credentials SET label = :label, username = :username, url = :url WHERE id = :id',
            ['label' => $label, 'username' => $username, 'url' => $url, 'id' => $id]
        );
    }

    public function touch(int $id): void
    {
        $this->db->execute('UPDATE client_credentials SET last_accessed_at = NOW() WHERE id = :id', ['id' => $id]);
    }

    public function delete(int $id): void
    {
        $this->db->execute('DELETE FROM client_credentials WHERE id = :id', ['id' => $id]);
    }

    public function allEncrypted(): array
    {
        return $this->db->fetchAll('SELECT id, secret_enc, nonce FROM client_credentials');
    }

    public function replaceSecret(int $id, string $cipher, string $nonce): void
    {
        $this->db->execute(
            'UPDATE client_credentials SET secret_enc = :secret_enc, nonce = :nonce WHERE id = :id',
            ['secret_enc' => $cipher, 'nonce' => $nonce, 'id' => $id]
        );
    }
}
