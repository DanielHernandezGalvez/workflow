# ClientOps — Especificación Técnica (v1 MVP)

Aplicación interna de gestión freelance para administrar clientes de desarrollo y mantenimiento web, bóveda de accesos cifrada, control de tiempos/estimaciones, calendario de renovaciones y bandeja de ideas personales.

---

## 1. Alcance del MVP (v1)

### Incluido en v1
- [ ] **Autenticación:** Login con sesión segura (`HttpOnly`, `Secure`, `SameSite=Strict`) y re-autenticación para revelar contraseñas.
- [ ] **Clientes:** CRUD completo, estados (`activo`, `mantenimiento`, `pausa`, `archivado`) y notas/enlaces de contenido.
- [ ] **Bóveda de accesos:** Almacenamiento cifrado de credenciales (WordPress, Hosting, DNS, Analytics, etc.) con copia rápida y revelado bajo demanda.
- [ ] **Proyectos y tareas:** Agrupación por cliente, categorías para estimación y comparación *estimado vs. real*.
- [ ] **Cronómetro resiliente:** Timer global en la barra superior persistido en MySQL (`started_at`) para sobrevivir recargas o cierres de navegador.
- [ ] **Calendario de renovaciones:** Seguimiento de dominios, hostings, cobros y videollamadas con alertas automáticas vía *cron job*.
- [ ] **Ideas y notas personales:** Bandeja independiente de clientes con etiquetas, estados y conversión a tarea.

### Fuera de v1 (Iteraciones futuras)
- Portal de acceso para clientes externos.
- Generación de facturas PDF / integración con pasarelas de pago.
- App móvil nativa o PWA con modo offline completo.

---

## 2. Arquitectura en Hostinger

- **Frontend:** Astro (modo estático / SPA ligero con islas) desplegado en `public_html/`. Consume la API vía `fetch()` con `credentials: 'include'`.
- **Backend:** API REST en PHP 8+ usando PDO y respuestas JSON bajo `public_html/api/`.
- **Base de Datos:** MySQL (Hostinger).
- **Cron Job:** Script CLI en PHP ejecutado diariamente desde el panel de Hostinger (`cron/send_reminders.php`) para alertas de vencimientos.
- **Seguridad de llaves:** La llave maestra de cifrado y credenciales de BD viven en un archivo de configuración **fuera de `public_html/`** (ej. `/home/usuario/config/env.php`).

```mermaid
flowchart LR
    subgraph Cliente["Navegador"]
        A[Astro Static UI]
    end
    subgraph Hostinger["Hosting Compartido (Hostinger)"]
        B[API REST PHP<br/>public_html/api/]
        C[(MySQL)]
        D[Config / Llave Maestra<br/>fuera de public_html]
        E[Cron Job Diario<br/>send_reminders.php]
    end
    A <-->|HTTPS JSON + Cookie HttpOnly| B
    B <--> C
    B -.->|Lee secretos| D
    E -->|Consulta vencimientos| C
    E -->|Envía alerta| F[Correo / Webhook]
```

---

## 3. Modelo de Datos (MySQL)

```mermaid
erDiagram
    clients ||--o{ client_credentials : "tiene"
    clients ||--o{ projects : "tiene"
    clients ||--o{ renewals_events : "asociado a"
    projects ||--o{ tasks : "contiene"
    tasks ||--o{ time_entries : "registra"

    clients {
        int id PK
        string name
        string company
        string email
        string primary_domain
        enum status "activo|mantenimiento|pausa|archivado"
        text notes
        datetime created_at
    }

    client_credentials {
        int id PK
        int client_id FK
        string label
        string username
        blob secret_enc
        blob nonce
        string url
        datetime last_accessed_at
    }

    projects {
        int id PK
        int client_id FK
        string title
        enum type "build|maintenance"
        decimal budget_hours
        enum status "activo|en_espera|completado"
    }

    tasks {
        int id PK
        int project_id FK
        string title
        string category
        int estimated_minutes
        enum status "pendiente|en_progreso|completada"
        datetime due_at
    }

    time_entries {
        int id PK
        int task_id FK
        datetime started_at
        datetime ended_at
        int duration_seconds
        boolean billable
    }

    renewals_events {
        int id PK
        int client_id FK "nullable"
        enum kind "domain|hosting|call|billing"
        string title
        datetime due_at
        decimal amount
        int remind_days
        boolean is_resolved
    }

    personal_notes {
        int id PK
        string title
        text body
        string tags
        enum status "idea|en_pruebas|listo"
        datetime created_at
    }
```

---

## 4. Contrato de API REST (Endpoints)

Base URL: `/api`  
*Nota: Todos los endpoints excepto `/auth/login` requieren sesión activa.*

### Autenticación y Bóveda
| Método | Ruta | Descripción | Auth extra |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Inicia sesión y emite cookie `HttpOnly` | No |
| `POST` | `/auth/logout` | Cierra la sesión actual | Sesión |
| `GET` | `/auth/me` | Verifica sesión y devuelve usuario activo | Sesión |
| `POST` | `/auth/reauth` | Valida contraseña/2FA para desbloquear bóveda | Sesión |

### Clientes y Credenciales
| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/clients` | Lista clientes (soporta `?status=&q=`) |
| `POST` | `/clients` | Crea un nuevo cliente |
| `GET` | `/clients/{id}` | Obtiene detalle del cliente y resumen de horas |
| `PATCH` | `/clients/{id}` | Actualiza datos, estado o notas de contenido |
| `DELETE` | `/clients/{id}` | Archiva o elimina un cliente |
| `GET` | `/clients/{id}/credentials` | Lista accesos con contraseñas enmascaradas |
| `POST` | `/clients/{id}/credentials` | Guarda credencial cifrando el secreto en servidor |
| `GET` | `/credentials/{id}/reveal` | Descifra y devuelve el secreto (requiere token de `reauth`) |
| `PATCH` | `/credentials/{id}` | Actualiza usuario, URL o contraseña |
| `DELETE` | `/credentials/{id}` | Elimina un acceso |

### Proyectos, Tareas y Cronómetro
| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/clients/{id}/projects` | Lista proyectos de un cliente |
| `POST` | `/projects` | Crea proyecto (`build` o `maintenance`) |
| `GET` | `/tasks` | Lista global de tareas (`?client_id=&status=`) |
| `POST` | `/tasks` | Crea tarea con `estimated_minutes` y `category` |
| `PATCH` | `/tasks/{id}` | Cambia estado, estimación o fecha |
| `GET` | `/time/active` | Devuelve el cronómetro activo actual (si existe) |
| `POST` | `/time/start` | Inicia un bloque (`time_entries`) con `started_at = NOW()` |
| `POST` | `/time/stop` | Cierra el bloque activo y guarda `duration_seconds` |
| `GET` | `/time/entries` | Historial de tiempos (`?from=&to=&client_id=`) |
| `PATCH` | `/time/entries/{id}` | Edita manualmente minutos olvidados o `billable` |
| `GET` | `/reports/estimates` | Comparativa *estimado vs. real* agrupada por categoría |

### Calendario de Renovaciones y Notas Personales
| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/events` | Lista eventos y renovaciones (`?month=&kind=`) |
| `POST` | `/events` | Crea dominio, hosting, cobro o videollamada |
| `PATCH` | `/events/{id}` | Reprograma o marca `is_resolved = true` |
| `DELETE` | `/events/{id}` | Elimina evento |
| `GET` | `/notes` | Lista ideas personales (`?status=&tag=`) |
| `POST` | `/notes` | Captura rápida de idea o nota |
| `PATCH` | `/notes/{id}` | Actualiza contenido, etiquetas o estado |
| `POST` | `/notes/{id}/convert` | Convierte una nota en tarea formal |

### Ajustes y Respaldos
| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/settings/export` | Descarga respaldo JSON de tablas no sensibles (o SQL cifrado) |

---

## 5. Flujos Críticos

### A. Cronómetro resiliente (anti-cierre de pestaña)
```mermaid
flowchart TD
    A[Click en Play] --> B[POST /api/time/start]
    B --> C[(MySQL: crea fila con started_at)]
    C --> D[UI muestra timer en Top Bar]
    D --> E{¿Se cierra/recarga la pestaña?}
    E -- Sí --> F[Al abrir app: GET /api/time/active]
    F --> G[Calcula NOW - started_at desde servidor]
    G --> D
    E -- No --> H[Click en Pause/Stop -> POST /api/time/stop]
    H --> I[Guarda ended_at y duration_seconds]
    I --> J[Actualiza estimado vs real]
```

### B. Bóveda de credenciales (cifrado simétrico)
```mermaid
sequenceDiagram
    autonumber
    actor Dev as Programador
    participant Astro as Astro UI
    participant PHP as API PHP
    participant DB as MySQL

    Dev->>Astro: Abre pestaña Accesos
    Astro->>PHP: GET /api/clients/{id}/credentials
    PHP->>DB: Lee metadata + secret_enc (sin descifrar)
    DB-->>PHP: Filas ocultas
    PHP-->>Astro: Lista con contraseñas enmascaradas
    Dev->>Astro: Click en "Revelar"
    Astro->>PHP: POST /api/auth/reauth
    PHP-->>Astro: Token temporal de bóveda
    Astro->>PHP: GET /api/credentials/{id}/reveal
    PHP->>DB: Lee secret_enc + nonce
    PHP->>PHP: Descifra con sodium_crypto_secretbox_open
    PHP-->>Astro: Contraseña en memoria (auto-ocultar en UI)
```

---

## 6. Decisiones de Seguridad y Diseño
1. **Cifrado de accesos:** Usar `sodium_crypto_secretbox` (XSalsa20-Poly1305) en PHP. Cada credencial genera un `nonce` único. Nunca guardar contraseñas en texto plano ni en `localStorage`.
2. **Consultas SQL:** 100% *prepared statements* con PDO para evitar SQL Injection.
3. **CORS y CSRF:** Si Astro y PHP viven en el mismo dominio (`tudominio.com` y `tudominio.com/api`), usar cookies `SameSite=Strict` evita la mayoría de vectores CSRF sin complicaciones extra.
4. **Cálculo de desviación:**
   $$\text{Factor de desviación} = \frac{\sum(\text{duration\_seconds} / 60)}{\sum(\text{estimated\_minutes})}$$
   Un valor $> 1.0$ indica subestimación en esa categoría de tarea.