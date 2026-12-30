<?php

declare(strict_types=1);

namespace DevOpsStudio\Service;

use DevOpsStudio\Exception\NotFoundException;
use DevOpsStudio\Exception\ValidationException;
use DevOpsStudio\Repository\TimeRepository;
use DevOpsStudio\Repository\WorkRepository;
use DevOpsStudio\Support\Clock;
use DevOpsStudio\Support\Validator;

final class WorkService
{
    public function __construct(
        private WorkRepository $work,
        private TimeRepository $time,
        private Clock $clock,
        private Validator $validator,
    ) {
    }

    public function projects(int $clientId): array
    {
        return $this->work->projectsByClient($clientId);
    }

    public function createProject(array $input): array
    {
        $id = $this->work->createProject(
            (int) ($input['client_id'] ?? 0),
            $this->validator->required($input['title'] ?? '', 'título'),
            $this->validator->enum($input['type'] ?? 'maintenance', ['build', 'maintenance'], 'tipo'),
            isset($input['budget_hours']) ? (float) $input['budget_hours'] : null
        );
        return $this->work->findProject($id) ?? ['id' => $id];
    }

    public function tasks(?int $clientId, ?string $status): array
    {
        return $this->work->tasks($clientId, $status);
    }

    public function createTask(array $input): array
    {
        $categoryId = isset($input['category_id']) ? (int) $input['category_id'] : null;
        if (!$categoryId && !empty($input['category'])) {
            $existing = $this->work->findCategoryByName((string) $input['category']);
            $categoryId = $existing ? (int) $existing['id'] : $this->work->addCategory((string) $input['category']);
        }

        $id = $this->work->createTask(
            (int) ($input['project_id'] ?? 0),
            $categoryId,
            $this->validator->required($input['title'] ?? '', 'título'),
            (int) ($input['estimated_minutes'] ?? 0),
            isset($input['due_at']) ? (string) $input['due_at'] : null
        );
        return $this->work->findTask($id) ?? ['id' => $id];
    }

    public function updateTask(int $id, array $input): array
    {
        $task = $this->work->findTask($id);
        if (!$task) {
            throw new NotFoundException('Tarea no encontrada');
        }

        $this->work->updateTask($id, [
            'title' => $input['title'] ?? $task['title'],
            'category_id' => $input['category_id'] ?? $task['category_id'],
            'estimated_minutes' => $input['estimated_minutes'] ?? $task['estimated_minutes'],
            'status' => $this->validator->enum($input['status'] ?? $task['status'], ['pendiente', 'en_progreso', 'completada'], 'estado'),
            'due_at' => $input['due_at'] ?? $task['due_at'],
        ]);

        return $this->work->findTask($id) ?? [];
    }

    public function activeTimer(): ?array
    {
        $active = $this->time->active();
        if (!$active) {
            return null;
        }
        $active['elapsed_seconds'] = max(0, $this->clock->timestamp() - strtotime((string) $active['started_at']));
        $active['server_now'] = $this->clock->now();
        return $active;
    }

    public function startTimer(int $taskId, bool $billable = true): array
    {
        if ($this->time->active()) {
            throw new ValidationException('Ya hay un cronómetro activo');
        }
        if (!$this->work->findTask($taskId)) {
            throw new NotFoundException('Tarea no encontrada');
        }
        $this->time->start($taskId, $this->clock->now(), $billable);
        $this->work->updateTask($taskId, [
            'title' => $this->work->findTask($taskId)['title'],
            'category_id' => $this->work->findTask($taskId)['category_id'],
            'estimated_minutes' => $this->work->findTask($taskId)['estimated_minutes'],
            'status' => 'en_progreso',
            'due_at' => $this->work->findTask($taskId)['due_at'],
        ]);
        return $this->activeTimer() ?? [];
    }

    public function stopTimer(): array
    {
        $active = $this->time->active();
        if (!$active) {
            throw new ValidationException('No hay un cronómetro activo');
        }
        $ended = $this->clock->now();
        $seconds = max(1, $this->clock->timestamp() - strtotime((string) $active['started_at']));
        $this->time->stop((int) $active['id'], $ended, $seconds);
        $active['ended_at'] = $ended;
        $active['duration_seconds'] = $seconds;
        return $active;
    }

    public function entries(?string $from, ?string $to, ?int $clientId): array
    {
        return $this->time->entries($from, $to, $clientId);
    }

    public function addManual(array $input): array
    {
        $minutes = (int) ($input['minutes'] ?? 0);
        if ($minutes <= 0) {
            throw new ValidationException('Los minutos deben ser mayores a cero');
        }
        $ended = $this->clock->now();
        $started = date('Y-m-d H:i:s', $this->clock->timestamp() - ($minutes * 60));
        $id = $this->time->addManual(
            (int) ($input['task_id'] ?? 0),
            $started,
            $ended,
            $minutes * 60,
            (bool) ($input['billable'] ?? true),
            isset($input['note']) ? (string) $input['note'] : null
        );
        return ['id' => $id];
    }

    public function updateEntry(int $id, array $input): void
    {
        $this->time->update(
            $id,
            (int) ($input['duration_seconds'] ?? 0),
            (bool) ($input['billable'] ?? true),
            isset($input['note']) ? (string) $input['note'] : null
        );
    }

    public function estimates(): array
    {
        return array_map(static function (array $row) {
            $estimated = (float) $row['estimated_minutes'];
            $real = (float) $row['real_minutes'];
            $row['deviation'] = $estimated > 0 ? round((($real / $estimated) - 1) * 100, 1) : null;
            return $row;
        }, $this->time->estimates());
    }

    public function categories(): array
    {
        return $this->work->categories();
    }

    public function addCategory(string $name): array
    {
        $id = $this->work->addCategory($this->validator->required($name, 'categoría'));
        return ['id' => $id, 'name' => $name];
    }
}
