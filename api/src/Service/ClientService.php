<?php

declare(strict_types=1);

namespace DevOpsStudio\Service;

use DevOpsStudio\Crypto\SecretBox;
use DevOpsStudio\Exception\NotFoundException;
use DevOpsStudio\Repository\CatalogRepository;
use DevOpsStudio\Repository\ClientRepository;
use DevOpsStudio\Repository\CredentialRepository;
use DevOpsStudio\Repository\WorkRepository;
use DevOpsStudio\Support\Validator;

final class ClientService
{
    public function __construct(
        private ClientRepository $clients,
        private CredentialRepository $credentials,
        private CatalogRepository $catalog,
        private WorkRepository $work,
        private SecretBox $secretBox,
        private Validator $validator,
        private AuthService $auth,
    ) {
    }

    public function list(?string $status, ?string $query): array
    {
        return array_map(static fn ($client) => $client->toArray(), $this->clients->search($status, $query));
    }

    public function detail(int $id): array
    {
        $client = $this->clients->find($id);
        if (!$client) {
            throw new NotFoundException('Cliente no encontrado');
        }

        return [
            'client' => $client->toArray(),
            'projects' => $this->work->projectsByClient($id),
            'tasks' => $this->work->tasks($id, null),
            'resources' => $this->catalog->resources($id),
            'credentials' => $this->maskedCredentials($id),
            'events' => array_values(array_filter(
                $this->catalog->events(null, null),
                static fn (array $event) => (int) ($event['client_id'] ?? 0) === $id
            )),
        ];
    }

    public function create(array $input): array
    {
        $id = $this->clients->create($this->payload($input));
        return $this->detail($id);
    }

    public function update(int $id, array $input): array
    {
        if (!$this->clients->find($id)) {
            throw new NotFoundException('Cliente no encontrado');
        }
        $this->clients->update($id, $this->payload($input, $this->clients->find($id)?->toArray() ?? []));
        return $this->detail($id);
    }

    public function archive(int $id): void
    {
        if (!$this->clients->find($id)) {
            throw new NotFoundException('Cliente no encontrado');
        }
        $this->clients->archive($id);
    }

    public function maskedCredentials(int $clientId): array
    {
        return array_map(static function (array $row) {
            $row['password_masked'] = '••••••••••••';
            return $row;
        }, $this->credentials->listByClient($clientId));
    }

    public function createCredential(int $clientId, array $input): array
    {
        if (!$this->clients->find($clientId)) {
            throw new NotFoundException('Cliente no encontrado');
        }
        $secret = $this->validator->required($input['secret'] ?? '', 'contraseña');
        $encrypted = $this->secretBox->encrypt($secret);
        $id = $this->credentials->create(
            $clientId,
            $this->validator->required($input['label'] ?? '', 'etiqueta'),
            isset($input['username']) ? (string) $input['username'] : null,
            isset($input['url']) ? (string) $input['url'] : null,
            $encrypted['cipher'],
            $encrypted['nonce']
        );
        return ['id' => $id];
    }

    public function reveal(int $userId, int $credentialId, ?string $vaultToken): array
    {
        $this->auth->assertVaultUnlocked($userId, $vaultToken);
        $row = $this->credentials->find($credentialId);
        if (!$row) {
            throw new NotFoundException('Acceso no encontrado');
        }
        $this->credentials->touch($credentialId);
        return [
            'id' => (int) $row['id'],
            'secret' => $this->secretBox->decrypt((string) $row['secret_enc'], (string) $row['nonce']),
        ];
    }

    public function updateCredential(int $id, array $input): void
    {
        $row = $this->credentials->find($id);
        if (!$row) {
            throw new NotFoundException('Acceso no encontrado');
        }
        $cipher = null;
        $nonce = null;
        if (!empty($input['secret'])) {
            $encrypted = $this->secretBox->encrypt((string) $input['secret']);
            $cipher = $encrypted['cipher'];
            $nonce = $encrypted['nonce'];
        }
        $this->credentials->update(
            $id,
            (string) ($input['label'] ?? $row['label']),
            isset($input['username']) ? (string) $input['username'] : $row['username'],
            isset($input['url']) ? (string) $input['url'] : $row['url'],
            $cipher,
            $nonce
        );
    }

    public function deleteCredential(int $id): void
    {
        $this->credentials->delete($id);
    }

    public function addResource(int $clientId, array $input): array
    {
        $id = $this->catalog->createResource(
            $clientId,
            $this->validator->required($input['title'] ?? '', 'título'),
            isset($input['url']) ? (string) $input['url'] : null,
            isset($input['notes']) ? (string) $input['notes'] : null
        );
        return ['id' => $id];
    }

    /** @param array<string, mixed> $input */
    /** @param array<string, mixed> $current */
    private function payload(array $input, array $current = []): array
    {
        return [
            'name' => $this->validator->required($input['name'] ?? $current['name'] ?? '', 'nombre'),
            'company' => $input['company'] ?? $current['company'] ?? null,
            'email' => $input['email'] ?? $current['email'] ?? null,
            'primary_domain' => $input['primary_domain'] ?? $current['primary_domain'] ?? null,
            'status' => $this->validator->enum($input['status'] ?? $current['status'] ?? 'activo', ['activo', 'mantenimiento', 'pausa', 'archivado'], 'estado'),
            'service' => $input['service'] ?? $current['service'] ?? null,
            'monthly_hours' => $input['monthly_hours'] ?? $current['monthly_hours'] ?? null,
            'notes' => $input['notes'] ?? $current['notes'] ?? null,
        ];
    }
}
