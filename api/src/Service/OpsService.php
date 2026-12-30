<?php

declare(strict_types=1);

namespace DevOpsStudio\Service;

use DevOpsStudio\Exception\NotFoundException;
use DevOpsStudio\Repository\CatalogRepository;
use DevOpsStudio\Repository\TimeRepository;
use DevOpsStudio\Repository\WorkRepository;
use DevOpsStudio\Support\Validator;

final class OpsService
{
    public function __construct(
        private CatalogRepository $catalog,
        private TimeRepository $time,
        private WorkRepository $work,
        private Validator $validator,
        private WorkService $workService,
    ) {
    }

    public function dashboard(): array
    {
        $settings = $this->catalog->settings();
        $tasks = $this->work->tasks(null, null);
        $activeTasks = array_values(array_filter($tasks, static fn (array $task) => $task['status'] !== 'completada'));
        $clients = [];
        foreach ($activeTasks as $task) {
            $clients[(int) $task['client_id']] = true;
        }
        $upcoming = $this->catalog->upcoming((int) ($settings['alert_preventive_days'] ?? 30));
        $overdue = array_values(array_filter($upcoming, static fn (array $event) => strtotime((string) $event['due_at']) < time() && !(int) $event['is_resolved']));
        $estimates = $this->workService->estimates();
        $estimated = array_sum(array_map(static fn (array $row) => (float) $row['estimated_minutes'], $estimates));
        $real = array_sum(array_map(static fn (array $row) => (float) $row['real_minutes'], $estimates));

        return [
            'hours_today' => round($this->time->todaySeconds() / 3600, 2),
            'daily_goal_hours' => (float) ($settings['daily_goal_hours'] ?? 6.5),
            'active_tasks' => count($activeTasks),
            'active_clients' => count($clients),
            'renewals_30' => count($upcoming),
            'renewals_overdue' => count($overdue),
            'deviation_percent' => $estimated > 0 ? round((($real / $estimated) - 1) * 100, 1) : 0,
            'tasks' => array_slice($activeTasks, 0, 8),
            'renewals' => array_slice($upcoming, 0, 6),
            'calls' => array_values(array_filter($upcoming, static fn (array $event) => $event['kind'] === 'call')),
            'timer' => $this->workService->activeTimer(),
        ];
    }

    public function events(?string $month, ?string $kind): array
    {
        return $this->catalog->events($month, $kind);
    }

    public function createEvent(array $input): array
    {
        $id = $this->catalog->createEvent([
            'client_id' => !empty($input['client_id']) ? (int) $input['client_id'] : null,
            'kind' => $this->validator->enum($input['kind'] ?? '', ['domain', 'hosting', 'call', 'billing'], 'tipo'),
            'title' => $this->validator->required($input['title'] ?? '', 'título'),
            'due_at' => $this->validator->required($input['due_at'] ?? '', 'fecha'),
            'amount' => $input['amount'] ?? null,
            'currency' => $input['currency'] ?? 'USD',
            'remind_days' => (int) ($input['remind_days'] ?? 30),
            'notes' => $input['notes'] ?? null,
        ]);
        return $this->catalog->findEvent($id) ?? ['id' => $id];
    }

    public function updateEvent(int $id, array $input): array
    {
        $event = $this->catalog->findEvent($id);
        if (!$event) {
            throw new NotFoundException('Evento no encontrado');
        }
        $this->catalog->updateEvent($id, [
            'client_id' => array_key_exists('client_id', $input) ? $input['client_id'] : $event['client_id'],
            'kind' => $input['kind'] ?? $event['kind'],
            'title' => $input['title'] ?? $event['title'],
            'due_at' => $input['due_at'] ?? $event['due_at'],
            'amount' => $input['amount'] ?? $event['amount'],
            'currency' => $input['currency'] ?? $event['currency'],
            'remind_days' => $input['remind_days'] ?? $event['remind_days'],
            'is_resolved' => array_key_exists('is_resolved', $input) ? (int) (bool) $input['is_resolved'] : $event['is_resolved'],
            'notes' => $input['notes'] ?? $event['notes'],
        ]);
        return $this->catalog->findEvent($id) ?? [];
    }

    public function deleteEvent(int $id): void
    {
        $this->catalog->deleteEvent($id);
    }

    public function notes(?string $status, ?string $tag): array
    {
        return $this->catalog->notes($status, $tag);
    }

    public function createNote(array $input): array
    {
        $id = $this->catalog->createNote(
            $this->validator->required($input['title'] ?? '', 'título'),
            isset($input['body']) ? (string) $input['body'] : null,
            isset($input['tags']) ? (string) $input['tags'] : null,
            $this->validator->enum($input['status'] ?? 'idea', ['idea', 'en_pruebas', 'listo'], 'estado')
        );
        return $this->catalog->findNote($id) ?? ['id' => $id];
    }

    public function updateNote(int $id, array $input): array
    {
        $note = $this->catalog->findNote($id);
        if (!$note) {
            throw new NotFoundException('Nota no encontrada');
        }
        $this->catalog->updateNote(
            $id,
            (string) ($input['title'] ?? $note['title']),
            $input['body'] ?? $note['body'],
            $input['tags'] ?? $note['tags'],
            $this->validator->enum($input['status'] ?? $note['status'], ['idea', 'en_pruebas', 'listo'], 'estado')
        );
        return $this->catalog->findNote($id) ?? [];
    }

    public function convertNote(int $id, array $input): array
    {
        $note = $this->catalog->findNote($id);
        if (!$note) {
            throw new NotFoundException('Nota no encontrada');
        }
        $task = $this->workService->createTask([
            'project_id' => (int) ($input['project_id'] ?? 0),
            'title' => $note['title'],
            'estimated_minutes' => (int) ($input['estimated_minutes'] ?? 60),
            'category' => $input['category'] ?? 'Soporte',
        ]);
        $this->catalog->updateNote($id, (string) $note['title'], $note['body'], $note['tags'], 'listo');
        return $task;
    }

    public function search(string $query): array
    {
        return $this->catalog->search($query);
    }

    public function settings(): array
    {
        return $this->catalog->settings();
    }

    public function updateSettings(array $input): array
    {
        $current = $this->catalog->settings();
        $this->catalog->updateSettings([
            'daily_goal_hours' => $input['daily_goal_hours'] ?? $current['daily_goal_hours'],
            'vault_lock_minutes' => $input['vault_lock_minutes'] ?? $current['vault_lock_minutes'],
            'alert_preventive_days' => $input['alert_preventive_days'] ?? $current['alert_preventive_days'],
            'alert_warning_days' => $input['alert_warning_days'] ?? $current['alert_warning_days'],
            'alert_critical_days' => $input['alert_critical_days'] ?? $current['alert_critical_days'],
            'reminder_email' => $input['reminder_email'] ?? $current['reminder_email'],
        ]);
        return $this->catalog->settings();
    }
}
