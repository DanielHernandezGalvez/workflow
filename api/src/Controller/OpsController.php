<?php

declare(strict_types=1);

namespace DevOpsStudio\Controller;

use DevOpsStudio\Database\Connection;
use DevOpsStudio\Http\Request;
use DevOpsStudio\Http\Response;
use DevOpsStudio\Service\OpsService;

final class OpsController
{
    public function __construct(private OpsService $ops, private Connection $db)
    {
    }

    public function dashboard(): Response
    {
        return Response::json(['ok' => true, 'data' => $this->ops->dashboard()]);
    }

    public function events(Request $request): Response
    {
        return Response::json([
            'ok' => true,
            'data' => $this->ops->events(
                $request->query('month') ? (string) $request->query('month') : null,
                $request->query('kind') ? (string) $request->query('kind') : null
            ),
        ]);
    }

    public function storeEvent(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->ops->createEvent($request->all())], 201);
    }

    public function updateEvent(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->ops->updateEvent($request->intParam('id'), $request->all())]);
    }

    public function destroyEvent(Request $request): Response
    {
        $this->ops->deleteEvent($request->intParam('id'));
        return Response::json(['ok' => true]);
    }

    public function notes(Request $request): Response
    {
        return Response::json([
            'ok' => true,
            'data' => $this->ops->notes(
                $request->query('status') ? (string) $request->query('status') : null,
                $request->query('tag') ? (string) $request->query('tag') : null
            ),
        ]);
    }

    public function storeNote(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->ops->createNote($request->all())], 201);
    }

    public function updateNote(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->ops->updateNote($request->intParam('id'), $request->all())]);
    }

    public function convertNote(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->ops->convertNote($request->intParam('id'), $request->all())]);
    }

    public function search(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->ops->search((string) $request->query('q', ''))]);
    }

    public function settings(): Response
    {
        return Response::json(['ok' => true, 'data' => $this->ops->settings()]);
    }

    public function updateSettings(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->ops->updateSettings($request->all())]);
    }

    public function export(): Response
    {
        $tables = ['clients', 'projects', 'tasks', 'time_entries', 'renewals_events', 'personal_notes', 'client_resources', 'task_categories', 'settings'];
        $dump = [];
        foreach ($tables as $table) {
            $dump[$table] = $this->db->fetchAll("SELECT * FROM {$table}");
        }
        $dump['client_credentials'] = $this->db->fetchAll(
            'SELECT id, client_id, label, username, url, last_accessed_at, created_at FROM client_credentials'
        );

        return Response::json(['ok' => true, 'data' => $dump]);
    }
}
