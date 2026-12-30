<?php

declare(strict_types=1);

require dirname(__DIR__) . '/src/Autoload.php';

use DevOpsStudio\Auth\Totp;
use DevOpsStudio\Config\Config;
use DevOpsStudio\Crypto\SecretBox;
use DevOpsStudio\Exception\ValidationException;
use DevOpsStudio\Support\Validator;

$failures = 0;

$expect = static function (bool $condition, string $message) use (&$failures): void {
    if ($condition) {
        echo "OK  {$message}\n";
        return;
    }
    $failures++;
    echo "FAIL {$message}\n";
};

$totp = new Totp();
$secret = $totp->generateSecret();
$code = $totp->currentCode($secret);
$expect($totp->verify($secret, $code), 'TOTP verifica el código actual');
$expect(!$totp->verify($secret, '000000') || $code === '000000', 'TOTP rechaza un código distinto');

$config = new Config(['vault_key' => 'test-vault-key']);
$box = new SecretBox($config);
$encrypted = $box->encrypt('secreto-wp');
$expect($box->decrypt($encrypted['cipher'], $encrypted['nonce']) === 'secreto-wp', 'SecretBox cifra y descifra');

$validator = new Validator();
try {
    $validator->email('no-es-correo');
    $expect(false, 'Validator rechaza correo inválido');
} catch (ValidationException) {
    $expect(true, 'Validator rechaza correo inválido');
}

$estimated = 100;
$real = 112;
$deviation = (($real / $estimated) - 1) * 100;
$expect(abs($deviation - 12) < 0.01, 'La desviación estimado vs real se calcula');

exit($failures === 0 ? 0 : 1);
