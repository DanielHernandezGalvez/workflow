<?php

declare(strict_types=1);

namespace DevOpsStudio\Repository;

use DevOpsStudio\Database\Connection;
use DevOpsStudio\Domain\Client;

final class ClientRepository
{
    public function __construct(private Connection $db)
    {
    }

    /** @return list<Client> */
    public function search(?string $status, ?string $query): array
    {
        $sql = 'SELECT c.*,
            COALESCE((
              SELECT SUM(te.duration_seconds) / 3600
              FROM time_entries te
              INNER JOIN tasks t ON t.id = te.task_id
              INNER JOIN projects p ON p.id = t.project_id
              WHERE p.client_id = c.id
                AND te.ended_at IS NOT NULL
                AND te.started_at >= DATE_FORMAT(NOW(), "%Y-%m-01")
            ), 0) AS hours_used,
            (
              SELECT MIN(e.due_at)
              FROM renewals_events e
              WHERE e.client_id = c.id AND e.is_resolved = 0
            ) AS next_renewal
          FROM clients c
          WHERE 1=1';
        $params = [];

        if ($status) {
            $sql .= ' AND c.status = :status';
            $params['status'] = $status;
        }
        if ($query) {
            $sql .= ' AND (c.name LIKE :q OR c.company LIKE :q OR c.primary_domain LIKE :q)';
            $params['q'] = '%' . $query . '%';
        }

        $sql .= ' ORDER BY c.company IS NULL, c.company, c.name';
        return array_map(static fn (array $row) => Client::fromRow($row), $this->db->fetchAll($sql, $params));
    }

    public function find(int $id): ?Client
    {
        $rows = $this->search(null, null);
        foreach ($rows as $client) {
            if ($client->id === $id) {
                return $client;
            }
        }

        $row = $this->db->fetch('SELECT * FROM clients WHERE id = :id', ['id' => $id]);
        return $row ? Client::fromRow($row) : null;
    }

    /** @param array<string, mixed> $data */
    public function create(array $data): int
    {
        $this->db->execute(
            'INSERT INTO clients (name, company, email, primary_domain, status, service, monthly_hours, notes)
             VALUES (:name, :company, :email, :primary_domain, :status, :service, :monthly_hours, :notes)',
            $data
        );
        return $this->db->lastInsertId();
    }

    /** @param array<string, mixed> $data */
    public function update(int $id, array $data): void
    {
        $data['id'] = $id;
        $this->db->execute(
            'UPDATE clients SET name = :name, company = :company, email = :email, primary_domain = :primary_domain,
             status = :status, service = :service, monthly_hours = :monthly_hours, notes = :notes WHERE id = :id',
            $data
        );
    }

    public function archive(int $id): void
    {
        $this->db->execute('UPDATE clients SET status = "archivado" WHERE id = :id', ['id' => $id]);
    }
}
