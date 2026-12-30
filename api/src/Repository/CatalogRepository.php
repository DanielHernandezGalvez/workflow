<?php

declare(strict_types=1);

namespace DevOpsStudio\Repository;

use DevOpsStudio\Database\Connection;

final class CatalogRepository
{
    public function __construct(private Connection $db)
    {
    }

    public function events(?string $month, ?string $kind): array
    {
        $sql = 'SELECT e.*, c.company, c.name AS client_name, c.primary_domain
                FROM renewals_events e
                LEFT JOIN clients c ON c.id = e.client_id
                WHERE 1=1';
        $params = [];
        if ($month) {
            $sql .= ' AND DATE_FORMAT(e.due_at, "%Y-%m") = :month';
            $params['month'] = $month;
        }
        if ($kind) {
            $sql .= ' AND e.kind = :kind';
            $params['kind'] = $kind;
        }
        $sql .= ' ORDER BY e.due_at';
        return $this->db->fetchAll($sql, $params);
    }

    public function upcoming(int $days): array
    {
        return $this->db->fetchAll(
            'SELECT e.*, c.company, c.primary_domain
             FROM renewals_events e
             LEFT JOIN clients c ON c.id = e.client_id
             WHERE e.is_resolved = 0 AND e.due_at <= DATE_ADD(NOW(), INTERVAL :days DAY)
             ORDER BY e.due_at',
            ['days' => $days]
        );
    }

    public function createEvent(array $data): int
    {
        $this->db->execute(
            'INSERT INTO renewals_events (client_id, kind, title, due_at, amount, currency, remind_days, notes)
             VALUES (:client_id, :kind, :title, :due_at, :amount, :currency, :remind_days, :notes)',
            $data
        );
        return $this->db->lastInsertId();
    }

    public function updateEvent(int $id, array $data): void
    {
        $data['id'] = $id;
        $this->db->execute(
            'UPDATE renewals_events SET client_id = :client_id, kind = :kind, title = :title, due_at = :due_at,
             amount = :amount, currency = :currency, remind_days = :remind_days, is_resolved = :is_resolved, notes = :notes
             WHERE id = :id',
            $data
        );
    }

    public function findEvent(int $id): ?array
    {
        return $this->db->fetch('SELECT * FROM renewals_events WHERE id = :id', ['id' => $id]);
    }

    public function deleteEvent(int $id): void
    {
        $this->db->execute('DELETE FROM renewals_events WHERE id = :id', ['id' => $id]);
    }

    public function notes(?string $status, ?string $tag): array
    {
        $sql = 'SELECT * FROM personal_notes WHERE 1=1';
        $params = [];
        if ($status) {
            $sql .= ' AND status = :status';
            $params['status'] = $status;
        }
        if ($tag) {
            $sql .= ' AND tags LIKE :tag';
            $params['tag'] = '%' . $tag . '%';
        }
        $sql .= ' ORDER BY updated_at DESC';
        return $this->db->fetchAll($sql, $params);
    }

    public function findNote(int $id): ?array
    {
        return $this->db->fetch('SELECT * FROM personal_notes WHERE id = :id', ['id' => $id]);
    }

    public function createNote(string $title, ?string $body, ?string $tags, string $status): int
    {
        $this->db->execute(
            'INSERT INTO personal_notes (title, body, tags, status) VALUES (:title, :body, :tags, :status)',
            ['title' => $title, 'body' => $body, 'tags' => $tags, 'status' => $status]
        );
        return $this->db->lastInsertId();
    }

    public function updateNote(int $id, string $title, ?string $body, ?string $tags, string $status): void
    {
        $this->db->execute(
            'UPDATE personal_notes SET title = :title, body = :body, tags = :tags, status = :status WHERE id = :id',
            ['title' => $title, 'body' => $body, 'tags' => $tags, 'status' => $status, 'id' => $id]
        );
    }

    public function resources(int $clientId): array
    {
        return $this->db->fetchAll('SELECT * FROM client_resources WHERE client_id = :id ORDER BY title', ['id' => $clientId]);
    }

    public function createResource(int $clientId, string $title, ?string $url, ?string $notes): int
    {
        $this->db->execute(
            'INSERT INTO client_resources (client_id, title, url, notes) VALUES (:client_id, :title, :url, :notes)',
            ['client_id' => $clientId, 'title' => $title, 'url' => $url, 'notes' => $notes]
        );
        return $this->db->lastInsertId();
    }

    public function settings(): array
    {
        return $this->db->fetch('SELECT * FROM settings WHERE id = 1') ?? [];
    }

    public function updateSettings(array $data): void
    {
        $this->db->execute(
            'UPDATE settings SET daily_goal_hours = :daily_goal_hours, vault_lock_minutes = :vault_lock_minutes,
             alert_preventive_days = :alert_preventive_days, alert_warning_days = :alert_warning_days,
             alert_critical_days = :alert_critical_days, reminder_email = :reminder_email WHERE id = 1',
            $data
        );
    }

    public function search(string $query): array
    {
        $like = '%' . $query . '%';
        return [
            'clients' => $this->db->fetchAll(
                'SELECT id, name, company, primary_domain FROM clients WHERE name LIKE :q OR company LIKE :q OR primary_domain LIKE :q LIMIT 8',
                ['q' => $like]
            ),
            'tasks' => $this->db->fetchAll(
                'SELECT t.id, t.title, c.company FROM tasks t
                 INNER JOIN projects p ON p.id = t.project_id
                 INNER JOIN clients c ON c.id = p.client_id
                 WHERE t.title LIKE :q LIMIT 8',
                ['q' => $like]
            ),
            'notes' => $this->db->fetchAll(
                'SELECT id, title, status FROM personal_notes WHERE title LIKE :q OR body LIKE :q LIMIT 8',
                ['q' => $like]
            ),
        ];
    }
}
