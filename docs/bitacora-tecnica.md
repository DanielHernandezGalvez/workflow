# Bitácora técnica de DevOps Studio

Documento vivo. Se actualiza conforme se construye el sitio. Describe estructuras de datos, patrones, decisiones y lo que falta.

Nombre en pantalla: **DevOps Studio**. Spec interna: ClientOps.

## 1. Objetivo

App interna para Wolf Marketing 360: clientes de desarrollo y mantenimiento, bóveda cifrada, proyectos, tareas, cronómetro, renovaciones e ideas personales.

Despliegue previsto: Hostinger, dos subdominios.

- UI Astro en `https://work.elcreadorweb.com`
- API PHP en `https://api.elcreadorweb.com`
- MySQL
- Cron diario
- Secretos fuera de `public_html`
- CORS con credenciales entre ambos orígenes

## 2. Stack

| Pieza | Tecnología | Motivo |
|---|---|---|
| UI | Astro estático + islas JS | Encaja en Hostinger sin Node en producción |
| API | PHP 8 orientado a objetos | Hosting compartido, PDO, sodium |
| Datos | MySQL | Base nativa de Hostinger |
| Auth | Sesión + TOTP | Login y bóveda del diseño |
| Estilo | Tokens de DevOps Studio | Fondo `#0D0E12`, acento índigo `#6366F1` |

Se retiró el stack anterior: Next.js, Drizzle, Better Auth, Neon y Vercel.

## 3. Estructura del repo

```
web/                 Astro
api/public/          Front controller
api/src/             Clases PHP
cron/                Avisos diarios
sql/                 Esquema y semilla local
config/              env.example.php
docs/                Esta bitácora y arquitectura
project-design/      Spec, pantallas y sistema visual
```

## 4. Patrones de diseño

La API se escribe en POO. Cada responsabilidad vive en una clase.

### Capas

```
Request
  -> Router
    -> Middleware (JSON, sesión, bóveda)
      -> Controller
        -> Service
          -> Repository
            -> PDO / MySQL
```

| Patrón | Dónde | Para qué |
|---|---|---|
| Front Controller | `api/public/index.php` | Un solo punto de entrada |
| Router | `Http\Router` | Método + ruta a controlador |
| Middleware / Pipeline | `Http\Pipeline` | Auth, JSON y errores |
| Controller | `Controller\*` | HTTP: entrada, código, JSON |
| Service | `Service\*` | Casos de uso y reglas |
| Repository | `Repository\*` | SQL con prepared statements |
| Entity | `Domain\*` | Objetos de dominio, sin secretos en listados |
| DTO / Array hydrator | `Domain\*` | Convertir filas a objetos y respuestas |
| Value Object | `Domain\Email`, estados | Validar valores cerrados |
| Dependency Injection | `Container` | Armar controladores sin `new` dispersos |
| Strategy | cifrado y TOTP | Aislar sodium y RFC 6238 |
| Factory | `SecretBox`, sesiones | Crear nonces, tokens y hashes |

Los controladores no hablan SQL. Los repositorios no conocen HTTP. Los servicios no imprimen JSON.

### Frontend

- Layout persistente: sidebar, top bar, timer y Ctrl+K
- Páginas Astro por vista
- Módulos JS por pantalla (`web/src/scripts`)
- Cliente HTTP único con `credentials: 'include'`

## 5. Estructuras de datos

### Auth y seguridad

- `users`: operador, hash de contraseña, TOTP cifrado, 2FA activo
- `recovery_codes`: códigos de un solo uso, hasheados
- `sessions`: token hasheado, expiración, cookie `HttpOnly`
- `vault_unlocks`: token corto tras reauth para revelar secretos
- `settings`: meta diaria, bloqueo de bóveda, umbrales 30/15/3

### Operación

- `clients`: cuenta, dominio, estado, servicio, horas mensuales, notas
- `client_credentials`: usuario, URL, `secret_enc`, `nonce`, último acceso
- `client_resources`: enlaces y notas de contenido
- `projects`: build o maintenance, bolsa de horas, estado
- `task_categories`: catálogo de estimación
- `tasks`: categoría, estimado, estado, vencimiento
- `time_entries`: `started_at`, `ended_at`, segundos, facturable
- `renewals_events`: dominio, hosting, cobro, videollamada
- `personal_notes`: ideas con tags y estado

Estados de cliente: `activo`, `mantenimiento`, `pausa`, `archivado`.

Estados de tarea: `pendiente`, `en_progreso`, `completada`.

Estados de idea: `idea`, `en_pruebas`, `listo`.

## 6. Flujos críticos

### Login con 2FA

1. Correo y contraseña.
2. Si 2FA está activo, TOTP de 6 dígitos o código de recuperación.
3. Se crea sesión y cookie `SameSite=Strict`.

### Bóveda

1. El listado sale enmascarado.
2. Revelar pide reauth (contraseña + TOTP).
3. El servidor descifra con `sodium_crypto_secretbox_open`.
4. La UI oculta el secreto sola. Nada queda en `localStorage`.

### Cronómetro

1. Un solo bloque activo.
2. `started_at` vive en MySQL.
3. Al recargar, el tiempo se calcula con el reloj del servidor.

### Desviación

`real_minutos / estimado_minutos`. Un valor mayor a 1 indica subestimación.

## 7. Pantallas

- Login / bloqueo / alta inicial con TOTP
- Dashboard
- Clientes y ficha (Resumen, Proyectos, Bóveda, Contenido, Renovaciones)
- Tareas y tiempos
- Calendario
- Ideas y notas
- Ajustes

## 8. Decisiones

- Un solo usuario operador.
- Datos anteriores del espacio Notion: no se migran.
- 2FA desde el primer corte.
- Contenido y archivos: links y notas, sin upload en v1.
- POO en PHP; el frontend se mantiene en módulos simples.
- Hostinger MCP se usará cuando el corte local esté listo.

## 9. Estado de construcción

- [x] Limpieza del stack Next.js
- [x] Esquema MySQL
- [x] API POO
- [x] Auth, 2FA y bóveda
- [x] Pantallas Astro
- [x] Cron de renovaciones
- [x] Pruebas
- [ ] Commit y push a GitHub
- [ ] Despliegue Hostinger desde Git

## 10. Fuera de v1

Portal de clientes, facturas PDF, pasarelas de pago, PWA offline y subida de archivos.
