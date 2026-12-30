# Arquitectura de DevOps Studio

## 1. Objetivo

Operar clientes, bóveda, tiempos y renovaciones desde una UI oscura de alta densidad, desplegable en Hostinger.

## 2. Capas

```
Astro (web/)
  -> fetch /api  (cookie HttpOnly)
    -> api/public/index.php
      -> Application / Router
        -> Controller
          -> Service
            -> Repository
              -> MySQL
```

La API está escrita en POO. El contenedor arma las dependencias. Los controladores no ejecutan SQL.

## 3. Carpetas

| Carpeta | Rol |
|---|---|
| `web/` | Pantallas Astro y scripts de UI |
| `api/src/Http` | Request, Response, Router |
| `api/src/Controller` | Entrada HTTP |
| `api/src/Service` | Casos de uso |
| `api/src/Repository` | Persistencia PDO |
| `api/src/Domain` | Entidades |
| `api/src/Auth` y `Crypto` | TOTP, hashes y sodium |
| `sql/` | Esquema MySQL |
| `cron/` | Avisos diarios |

## 4. Seguridad

- Sesión en cookie `HttpOnly` y `SameSite=Strict`
- Login con TOTP
- Secretos de bóveda cifrados con `sodium_crypto_secretbox`
- Revelar exige reauth y token temporal
- Prepared statements en todos los repositorios

## 5. Reloj del cronómetro

`GET /time/active` devuelve `started_at`. El servidor es la fuente de verdad. Un solo bloque puede estar abierto.
