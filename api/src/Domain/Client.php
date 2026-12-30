<?php

declare(strict_types=1);

namespace DevOpsStudio\Domain;

final class Client
{
    public function __construct(
        public readonly int $id,
        public readonly string $name,
        public readonly ?string $company,
        public readonly ?string $email,
        public readonly ?string $primaryDomain,
        public readonly string $status,
        public readonly ?string $service,
        public readonly ?float $monthlyHours,
        public readonly ?string $notes,
        public readonly ?float $hoursUsed = null,
        public readonly ?string $nextRenewal = null,
    ) {
    }

    /** @param array<string, mixed> $row */
    public static function fromRow(array $row): self
    {
        return new self(
            (int) $row['id'],
            (string) $row['name'],
            $row['company'] !== null ? (string) $row['company'] : null,
            $row['email'] !== null ? (string) $row['email'] : null,
            $row['primary_domain'] !== null ? (string) $row['primary_domain'] : null,
            (string) $row['status'],
            $row['service'] !== null ? (string) $row['service'] : null,
            $row['monthly_hours'] !== null ? (float) $row['monthly_hours'] : null,
            $row['notes'] !== null ? (string) $row['notes'] : null,
            isset($row['hours_used']) ? (float) $row['hours_used'] : null,
            isset($row['next_renewal']) ? (string) $row['next_renewal'] : null,
        );
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'company' => $this->company,
            'email' => $this->email,
            'primary_domain' => $this->primaryDomain,
            'status' => $this->status,
            'service' => $this->service,
            'monthly_hours' => $this->monthlyHours,
            'notes' => $this->notes,
            'hours_used' => $this->hoursUsed,
            'next_renewal' => $this->nextRenewal,
        ];
    }
}
