<?php

declare(strict_types=1);

namespace DevOpsStudio\Controller;

use DevOpsStudio\Http\Request;
use DevOpsStudio\Http\Response;
use DevOpsStudio\Service\WorkService;

final class WorkController
{
    public function __construct(private WorkService $work)
    {
    }

    public function projects(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->projects($request->intParam('id'))]);
    }

    public function storeProject(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->createProject($request->all())], 201);
    }

    public function tasks(Request $request): Response
    {
        return Response::json([
            'ok' => true,
            'data' => $this->work->tasks(
                $request->query('client_id') ? (int) $request->query('client_id') : null,
                $request->query('status') ? (string) $request->query('status') : null
            ),
        ]);
    }

    public function storeTask(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->createTask($request->all())], 201);
    }

    public function updateTask(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->updateTask($request->intParam('id'), $request->all())]);
    }

    public function active(): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->activeTimer()]);
    }

    public function start(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->startTimer((int) $request->input('task_id'), (bool) $request->input('billable', true))]);
    }

    public function stop(): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->stopTimer()]);
    }

    public function entries(Request $request): Response
    {
        return Response::json([
            'ok' => true,
            'data' => $this->work->entries(
                $request->query('from') ? (string) $request->query('from') : null,
                $request->query('to') ? (string) $request->query('to') : null,
                $request->query('client_id') ? (int) $request->query('client_id') : null
            ),
        ]);
    }

    public function manual(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->addManual($request->all())], 201);
    }

    public function updateEntry(Request $request): Response
    {
        $this->work->updateEntry($request->intParam('id'), $request->all());
        return Response::json(['ok' => true]);
    }

    public function estimates(): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->estimates()]);
    }

    public function categories(): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->categories()]);
    }

    public function storeCategory(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->work->addCategory((string) $request->input('name', ''))], 201);
    }
}
