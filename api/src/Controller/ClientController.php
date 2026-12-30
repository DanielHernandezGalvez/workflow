<?php

declare(strict_types=1);

namespace DevOpsStudio\Controller;

use DevOpsStudio\Http\Request;
use DevOpsStudio\Http\Response;
use DevOpsStudio\Service\ClientService;

final class ClientController
{
    public function __construct(private ClientService $clients)
    {
    }

    public function index(Request $request): Response
    {
        return Response::json([
            'ok' => true,
            'data' => $this->clients->list(
                $request->query('status') ? (string) $request->query('status') : null,
                $request->query('q') ? (string) $request->query('q') : null
            ),
        ]);
    }

    public function show(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->clients->detail($request->intParam('id'))]);
    }

    public function store(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->clients->create($request->all())], 201);
    }

    public function update(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->clients->update($request->intParam('id'), $request->all())]);
    }

    public function destroy(Request $request): Response
    {
        $this->clients->archive($request->intParam('id'));
        return Response::json(['ok' => true]);
    }

    public function credentials(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->clients->maskedCredentials($request->intParam('id'))]);
    }

    public function storeCredential(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->clients->createCredential($request->intParam('id'), $request->all())], 201);
    }

    public function reveal(Request $request): Response
    {
        return Response::json([
            'ok' => true,
            'data' => $this->clients->reveal(
                (int) $request->userId(),
                $request->intParam('id'),
                $request->query('vault_token') ? (string) $request->query('vault_token') : ($request->input('vault_token') ? (string) $request->input('vault_token') : null)
            ),
        ]);
    }

    public function updateCredential(Request $request): Response
    {
        $this->clients->updateCredential($request->intParam('id'), $request->all());
        return Response::json(['ok' => true]);
    }

    public function destroyCredential(Request $request): Response
    {
        $this->clients->deleteCredential($request->intParam('id'));
        return Response::json(['ok' => true]);
    }

    public function storeResource(Request $request): Response
    {
        return Response::json(['ok' => true, 'data' => $this->clients->addResource($request->intParam('id'), $request->all())], 201);
    }
}
