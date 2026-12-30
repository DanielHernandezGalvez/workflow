<?php

declare(strict_types=1);

namespace DevOpsStudio\Repository;

use DevOpsStudio\Database\Connection;

final class TimeRepository
{
    public function __construct(private Connection $db)
    {
    }

    public function active(): ?array
    {
        return $this->db->fetch(
            'SELECT te.*, t.title AS task_title, t.estimated_minutes, p.client_id, c.company, c.name AS client_name
             FROM time_entries te
             INNER JOIN tasks t ON t.id = te.task_id
             INNER JOIN projects p ON p.id = t.project_id
             INNER JOIN clients c ON c.id = p.client_id
             WHERE te.ended_at IS NULL
             ORDER BY te.id DESC LIMIT 1'
        );
    }

    public function start(int $taskId, string $startedAt, bool $billable): int
    {
        $this->db->execute(
            'INSERT INTO time_entries (task_id, started_at, billable) VALUES (:task_id, :started_at, :billable)',
            ['task_id' => $taskId, 'started_at' => $startedAt, 'billable' => $billable ? 1 : 0]
        );
        return $this->db->lastInsertId();
    }

    public function stop(int $id, string $endedAt, int $seconds): void
    {
        $this->db->execute(
            'UPDATE time_entries SET ended_at = :ended_at, duration_seconds = :duration_seconds WHERE id = :id',
            ['ended_at' => $endedAt, 'duration_seconds' => $seconds, 'id' => $id]
        );
    }

    public function entries(?string $from, ?string $to, ?int $clientId): array
    {
        $sql = 'SELECT te.*, t.title AS task_title, c.company, c.name AS client_name, p.client_id
                FROM time_entries te
                INNER JOIN tasks t ON t.id = te.task_id
                INNER JOIN projects p ON p.id = t.project_id
                INNER JOIN clients c ON c.id = p.client_id
                WHERE te.ended_at IS NOT NULL';
        $params = [];
        if ($from) {
            $sql .= ' AND te.started_at >= :from';
            $params['from'] = $from;
        }
        if ($to) {
            $sql .= ' AND te.started_at <= :to';
            $params['to'] = $to;
        }
        if ($clientId) {
            $sql .= ' AND p.client_id = :client_id';
            $params['client_id'] = $clientId;
        }
        $sql .= ' ORDER BY te.started_at DESC';
        return $this->db->fetchAll($sql, $params);
    }

    public function addManual(int $taskId, string $startedAt, string $endedAt, int $seconds, bool $billable, ?string $note): int
    {
        $this->db->execute(
            'INSERT INTO time_entries (task_id, started_at, ended_at, duration_seconds, billable, note)
             VALUES (:task_id, :started_at, :ended_at, :duration_seconds, :billable, :note)',
            [
                'task_id' => $taskId,
                'started_at' => $startedAt,
                'ended_at' => $endedAt,
                'duration_seconds' => $seconds,
                'billable' => $billable ? 1 : 0,
                'note' => $note,
            ]
        );
        return $this->db->lastInsertId();
    }

    public function update(int $id, int $seconds, bool $billable, ?string $note): void
    {
        $this->db->execute(
            'UPDATE time_entries SET duration_seconds = :duration_seconds, billable = :billable, note = :note WHERE id = :id',
            ['duration_seconds' => $seconds, 'billable' => $billable ? 1 : 0, 'note' => $note, 'id' => $id]
        );
    }

    public function todaySeconds(): int
    {
        $row = $this->db->fetch(
            'SELECT COALESCE(SUM(duration_seconds), 0) AS total FROM time_entries
             WHERE ended_at IS NOT NULL AND DATE(started_at) = CURDATE()'
        );
        return (int) ($row['total'] ?? 0);
    }

    public function estimates(): array
    {
        return $this->db->fetchAll(
            'SELECT COALESCE(cat.name, "Sin categoría") AS category,
                    COALESCE(SUM(t.estimated_minutes), 0) AS estimated_minutes,
                    COALESCE(SUM((
                      SELECT COALESCE(SUM(te.duration_seconds), 0) FROM time_entries te
                      WHERE te.task_id = t.id AND te.ended_at IS NOT NULL
                    )), 0) / 60 AS real_minutes
             FROM tasks t
             LEFT JOIN task_categories cat ON cat.id = t.category_id
             GROUP BY cat.name
             ORDER BY cat.name'
        );
    }
}
