<?php

declare(strict_types=1);

namespace DevOpsStudio\Repository;

use DevOpsStudio\Database\Connection;

final class WorkRepository
{
    public function __construct(private Connection $db)
    {
    }

    public function projectsByClient(int $clientId): array
    {
        return $this->db->fetchAll('SELECT * FROM projects WHERE client_id = :id ORDER BY title', ['id' => $clientId]);
    }

    public function createProject(int $clientId, string $title, string $type, ?float $budgetHours): int
    {
        $this->db->execute(
            'INSERT INTO projects (client_id, title, type, budget_hours) VALUES (:client_id, :title, :type, :budget_hours)',
            ['client_id' => $clientId, 'title' => $title, 'type' => $type, 'budget_hours' => $budgetHours]
        );
        return $this->db->lastInsertId();
    }

    public function findProject(int $id): ?array
    {
        return $this->db->fetch('SELECT * FROM projects WHERE id = :id', ['id' => $id]);
    }

    public function tasks(?int $clientId, ?string $status): array
    {
        $sql = 'SELECT t.*, p.client_id, p.title AS project_title, c.company, c.name AS client_name, cat.name AS category_name,
                  COALESCE((SELECT SUM(duration_seconds) FROM time_entries te WHERE te.task_id = t.id AND te.ended_at IS NOT NULL), 0) AS real_seconds
                FROM tasks t
                INNER JOIN projects p ON p.id = t.project_id
                INNER JOIN clients c ON c.id = p.client_id
                LEFT JOIN task_categories cat ON cat.id = t.category_id
                WHERE 1=1';
        $params = [];
        if ($clientId) {
            $sql .= ' AND p.client_id = :client_id';
            $params['client_id'] = $clientId;
        }
        if ($status) {
            $sql .= ' AND t.status = :status';
            $params['status'] = $status;
        }
        $sql .= ' ORDER BY c.company, t.status, t.title';
        return $this->db->fetchAll($sql, $params);
    }

    public function findTask(int $id): ?array
    {
        $rows = $this->tasks(null, null);
        foreach ($rows as $row) {
            if ((int) $row['id'] === $id) {
                return $row;
            }
        }
        return $this->db->fetch('SELECT * FROM tasks WHERE id = :id', ['id' => $id]);
    }

    public function createTask(int $projectId, ?int $categoryId, string $title, int $estimatedMinutes, ?string $dueAt): int
    {
        $this->db->execute(
            'INSERT INTO tasks (project_id, category_id, title, estimated_minutes, due_at)
             VALUES (:project_id, :category_id, :title, :estimated_minutes, :due_at)',
            [
                'project_id' => $projectId,
                'category_id' => $categoryId,
                'title' => $title,
                'estimated_minutes' => $estimatedMinutes,
                'due_at' => $dueAt,
            ]
        );
        return $this->db->lastInsertId();
    }

    public function updateTask(int $id, array $fields): void
    {
        $this->db->execute(
            'UPDATE tasks SET title = :title, category_id = :category_id, estimated_minutes = :estimated_minutes,
             status = :status, due_at = :due_at WHERE id = :id',
            $fields + ['id' => $id]
        );
    }

    public function categories(): array
    {
        return $this->db->fetchAll(
            'SELECT cat.*, (SELECT COUNT(*) FROM tasks t WHERE t.category_id = cat.id) AS task_count
             FROM task_categories cat ORDER BY cat.name'
        );
    }

    public function addCategory(string $name): int
    {
        $this->db->execute('INSERT INTO task_categories (name) VALUES (:name)', ['name' => $name]);
        return $this->db->lastInsertId();
    }

    public function findCategoryByName(string $name): ?array
    {
        return $this->db->fetch('SELECT * FROM task_categories WHERE name = :name', ['name' => $name]);
    }
}
