<?php

declare(strict_types=1);

namespace DevOpsStudio\Service;

use DevOpsStudio\Auth\PasswordHasher;
use DevOpsStudio\Auth\Totp;
use DevOpsStudio\Config\Config;
use DevOpsStudio\Crypto\SecretBox;
use DevOpsStudio\Exception\UnauthorizedException;
use DevOpsStudio\Exception\ValidationException;
use DevOpsStudio\Repository\SessionRepository;
use DevOpsStudio\Repository\UserRepository;
use DevOpsStudio\Support\Clock;
use DevOpsStudio\Support\Token;
use DevOpsStudio\Support\Validator;

final class AuthService
{
    public function __construct(
        private UserRepository $users,
        private SessionRepository $sessions,
        private PasswordHasher $hasher,
        private Totp $totp,
        private SecretBox $secretBox,
        private Token $tokens,
        private Clock $clock,
        private Validator $validator,
        private Config $config,
    ) {
    }

    public function needsSetup(): bool
    {
        return $this->users->count() === 0;
    }

    /** @return array<string, mixed> */
    public function setup(array $input): array
    {
        if (!$this->needsSetup()) {
            throw new ValidationException('El operador ya existe');
        }

        $name = $this->validator->required($input['name'] ?? '', 'nombre');
        $email = $this->validator->email($input['email'] ?? '');
        $password = $this->validator->required($input['password'] ?? '', 'contraseña');
        if (strlen($password) < 10) {
            throw new ValidationException('La contraseña debe tener al menos 10 caracteres');
        }

        $userId = $this->users->create($name, $email, $this->hasher->hash($password));
        $secret = $this->totp->generateSecret();
        $encrypted = $this->secretBox->encrypt($secret);
        $this->users->saveTotp($userId, $encrypted['cipher'], $encrypted['nonce'], false);

        $codes = $this->tokens->recoveryCodes();
        $this->users->storeRecoveryCodes($userId, array_map(fn (string $code) => $this->hasher->hash($code), $codes));

        return [
            'user_id' => $userId,
            'secret' => $secret,
            'otpauth' => $this->totp->provisioningUri($secret, $email),
            'recovery_codes' => $codes,
        ];
    }

    public function confirmSetup(int $userId, string $code): void
    {
        $user = $this->users->findById($userId);
        if (!$user || !$user->totpSecretEnc || !$user->totpNonce) {
            throw new ValidationException('No hay enrolamiento pendiente');
        }

        $secret = $this->secretBox->decrypt($user->totpSecretEnc, $user->totpNonce);
        if (!$this->totp->verify($secret, $code)) {
            throw new ValidationException('El código 2FA no es válido');
        }

        $this->users->saveTotp($userId, $user->totpSecretEnc, $user->totpNonce, true);
    }

    /** @return array{token: string, user: array<string, mixed>} */
    public function login(array $input): array
    {
        $email = $this->validator->email($input['email'] ?? '');
        $password = $this->validator->required($input['password'] ?? '', 'contraseña');
        $user = $this->users->findByEmail($email);

        if (!$user || !$this->hasher->verify($password, $user->passwordHash)) {
            throw new UnauthorizedException('Correo o contraseña incorrectos');
        }

        if ($user->totpEnabled) {
            $code = trim((string) ($input['totp'] ?? ''));
            $recovery = trim((string) ($input['recovery_code'] ?? ''));
            $secret = $this->secretBox->decrypt((string) $user->totpSecretEnc, (string) $user->totpNonce);
            $ok = $code !== '' && $this->totp->verify($secret, $code);
            if (!$ok && $recovery !== '') {
                $ok = $this->users->consumeRecoveryCode($user->id, strtoupper($recovery), $this->hasher->verify(...));
            }
            if (!$ok) {
                throw new UnauthorizedException('El código 2FA no es válido');
            }
        }

        $token = $this->tokens->generate();
        $this->sessions->create(
            $user->id,
            $this->tokens->hash($token),
            $this->clock->plusHours($this->config->int('session.lifetime_hours', 12)),
            $this->clock->now()
        );

        return ['token' => $token, 'user' => $user->toPublicArray()];
    }

    public function userIdFromCookie(?string $token): int
    {
        if (!$token) {
            throw new UnauthorizedException();
        }

        $session = $this->sessions->findValid($this->tokens->hash($token), $this->clock->now());
        if (!$session) {
            throw new UnauthorizedException();
        }

        $this->sessions->touch((int) $session['id'], $this->clock->now());
        return (int) $session['user_id'];
    }

    public function logout(?string $token): void
    {
        if ($token) {
            $this->sessions->deleteByHash($this->tokens->hash($token));
        }
    }

    public function me(int $userId): array
    {
        $user = $this->users->findById($userId);
        if (!$user) {
            throw new UnauthorizedException();
        }
        return $user->toPublicArray();
    }

    public function reauth(int $userId, array $input): string
    {
        $user = $this->users->findById($userId);
        $password = $this->validator->required($input['password'] ?? '', 'contraseña');
        if (!$user || !$this->hasher->verify($password, $user->passwordHash)) {
            throw new UnauthorizedException('No se pudo reautenticar');
        }

        if ($user->totpEnabled) {
            $secret = $this->secretBox->decrypt((string) $user->totpSecretEnc, (string) $user->totpNonce);
            if (!$this->totp->verify($secret, (string) ($input['totp'] ?? ''))) {
                throw new UnauthorizedException('El código 2FA no es válido');
            }
        }

        $token = $this->tokens->generate();
        $this->sessions->createVaultUnlock(
            $userId,
            $this->tokens->hash($token),
            $this->clock->plusMinutes(10)
        );
        return $token;
    }

    public function assertVaultUnlocked(int $userId, ?string $token): void
    {
        if (!$token || !$this->sessions->findValidVaultUnlock($userId, $this->tokens->hash($token), $this->clock->now())) {
            throw new UnauthorizedException('La bóveda está bloqueada');
        }
    }

    public function cookie(string $token, bool $clear = false): string
    {
        $name = $this->config->string('session.cookie', 'devops_session');
        $secure = $this->config->bool('session.secure') ? 'Secure; ' : '';
        $sameSite = $this->config->string('session.same_site', 'Lax');
        $expires = $clear ? 'Thu, 01 Jan 1970 00:00:00 GMT' : gmdate('D, d M Y H:i:s T', time() + $this->config->int('session.lifetime_hours', 12) * 3600);
        $value = $clear ? '' : $token;
        return sprintf('%s=%s; Expires=%s; Path=/; HttpOnly; %sSameSite=%s', $name, $value, $expires, $secure, $sameSite);
    }
}
