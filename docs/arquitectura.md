# Arquitectura de Selftrack

Documento técnico de cómo está organizada la aplicación después de separar la capa de acceso a datos. Complementa `docs/proceso-creacion.md`.

## 1. Objetivo

Selftrack es una app de un solo usuario para operar clientes de Wolf Marketing 360 desde una pantalla chica. El código queda partido para que:

- las pantallas lean y escriban sin hablar con Drizzle,
- cada consulta y mutación filtre por `userId`,
- las operaciones de varios pasos corran en transacción,
- más adelante una API o el asistente puedan reutilizar los mismos módulos.

No se usa un Repository clásico con una interfaz por tabla. Drizzle ya es el data mapper. La capa intermedia es un **Data Access Layer** agrupado por agregado, como recomienda Next.js para proyectos nuevos.

## 2. Capas

```
Pantallas (Server Components)
  ├─ lecturas  → src/lib/queries.ts → src/server/*
  └─ escrituras → src/app/actions.ts → src/server/*

src/server/*  →  Drizzle  →  Postgres
src/lib/vault.ts  →  cookies + src/server/vault-profile.ts
src/lib/auth.ts  →  Better Auth + Drizzle
```

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| UI | `src/app`, `src/components` | Render, formularios, toasts, navegación |
| Actions | `src/app/actions.ts` | Sesión, FormData, revalidate, `ActionResult` |
| Lecturas | `src/lib/queries.ts` | Fachada estable para las páginas |
| DAL | `src/server` | Autorización por `userId`, reglas y SQL |
| Dominio de bóveda | `src/lib/vault.ts`, `vault-crypto.ts` | Frase, cookie y cifrado |
| Persistencia | `src/db` | Schema, pool y migraciones |
| Catálogos | `src/lib/constants.ts` | Tipos, estados, checklists y etiquetas |

Regla práctica: si un archivo de `src/app` o `src/components` necesita datos, importa `queries`, `actions` o `vault`. Drizzle queda detrás de `src/server`, salvo Better Auth.

Todos los módulos de `src/server` importan `server-only` para que no puedan entrar al bundle del cliente.

## 3. Módulos por agregado

| Módulo | Agregado | Qué cubre |
|---|---|---|
| `src/server/clients.ts` | Cliente | Listar, abrir, crear expediente con primer proyecto, actualizar ficha |
| `src/server/projects.ts` | Proyecto | Alta, edición, tecnologías y checklist |
| `src/server/tasks.ts` | Tarea | Alta, matriz, completar, acuerdos de junta |
| `src/server/timer.ts` | Tiempo | Timer único, horas manuales, totales |
| `src/server/dates.ts` | Fecha | Agenda y altas |
| `src/server/inbox.ts` | Bandeja | Captura y resolución |
| `src/server/resources.ts` | Recurso | Links del expediente |
| `src/server/meetings.ts` | Junta | Transcripción y resumen |
| `src/server/credentials.ts` | Acceso | Guardar y revelar secretos cifrados |
| `src/server/vault-profile.ts` | Bóveda | Salt y verificador |
| `src/server/technologies.ts` | Catálogo | Semilla de stack |
| `src/server/search.ts` | Búsqueda | Clientes, proyectos, tareas y recursos |
| `src/server/productivity.ts` | Métricas | Proyectos, horas y tecnologías |
| `src/server/checklist.ts` | Checklist | Serializar y leer el JSON del proyecto |

Cada función pública recibe `userId` como primer argumento, salvo `ensureTechnologies`, que es un catálogo global.

## 4. Estructuras de datos

### 4.1 Tablas de autenticación

Better Auth usa `user`, `session`, `account` y `verification`.

### 4.2 Tablas de trabajo

- `clients`: expediente, contacto, WhatsApp, notas, `last_opened_at`
- `projects`: tipo, estado, URLs, hosting, dominio, checklist, `started_at`, `delivered_at`
- `technologies` y `project_technologies`: stack N:M
- `time_entries`: timer o carga manual; `ended_at` nulo marca el timer activo
- `credentials`: metadatos visibles y `username_enc`, `password_enc`, `notes_enc`
- `resources`, `meetings`, `tasks`, `dates`, `inbox_items`
- `vault_profiles`: salt y verificador de la frase

El cliente es el agregado raíz del expediente. El proyecto concentra horas y tecnologías para medir productividad por sitio.

### 4.3 Formas especiales

- **Checklist**: JSON en `projects.checklist`, lista de `{ item, done }`. Se arma desde `CHECKLISTS` según el tipo.
- **Enums de aplicación**: `type`, `status` y `kind` se guardan como texto. Los valores válidos viven en `constants.ts`.
- **Secretos**: AES-256-GCM. La llave sale de la frase de bóveda, no del login.
- **Catálogos**: `PROJECT_TYPES`, `PROJECT_STATUSES`, `DATE_KINDS`, `CREDENTIAL_KINDS`, `RESOURCE_KINDS`, `TECHNOLOGY_CATALOG`, `LABELS`.

Tipos de proyecto actuales: `landing`, `sitio`, `rediseño`, `ecommerce`, `correo`, `mantenimiento`.

## 5. Patrones

### 5.1 Software

- **Server Components + Server Actions**: las páginas leen en servidor; los formularios mutan con actions.
- **Data Access Layer**: `src/server` concentra SQL y pertenencia al usuario.
- **Fachada de lectura**: `queries.ts` reexporta el DAL para no acoplar cada página a la carpeta interna.
- **Transaction Script en el borde**: cada action parsea el formulario y delega.
- **Result object**: `ActionResult` con `ok`, `message` y `redirectTo` opcional.
- **Facade de formulario**: `ActionForm` muestra skeleton, toast y refresh.
- **Transacción**: crear cliente + proyecto, actualizar proyecto + tecnologías, arrancar timer, resolver bandeja.
- **Adapter**: Better Auth sobre Drizzle.
- **Envelope encryption**: scrypt + AES-256-GCM + cookie httpOnly de 20 minutos.

### 5.2 Producto

- Expediente por cliente
- Captura rápida en bandeja
- Eisenhower por toque
- Timer único por usuario
- Bóveda con frase aparte
- Gráficas honestas: un proyecto sin fechas u horas no entra al promedio

## 6. Flujos principales

### Crear expediente

1. `createClientAction` exige sesión y nombre.
2. `createClientWithProject` abre una transacción.
3. Inserta el cliente y el primer proyecto con checklist del tipo elegido.
4. Si falla el proyecto, no queda un cliente huérfano.
5. La action redirige a `/clientes/[id]`.

### Guardar proyecto

1. `updateProject` comprueba que el proyecto sea del usuario.
2. En una transacción actualiza la ficha, borra tecnologías y vuelve a insertar las marcadas.

### Timer

1. `startTimer` comprueba el proyecto.
2. Cierra cualquier timer abierto del usuario y abre uno nuevo, en la misma transacción.
3. `stopTimer` calcula minutos con mínimo de 1.

### Bóveda

1. El login no abre secretos.
2. `setupVault` / `unlockVault` derivan la llave y la guardan envuelta en cookie.
3. `createCredential` y `revealCredential` cifran o descifran solo con esa llave.

## 7. Autorización

- `proxy.ts` exige cookie de sesión, salvo en `/auth`.
- Cada action llama `requireSession()`.
- El DAL vuelve a filtrar por `userId`.
- Crear proyecto, recurso, junta, acceso u horas comprueba que el cliente o proyecto pertenezca al usuario.
- `getProjectTechnologies` ahora pide `userId` y valida el proyecto antes de devolver el stack.

## 8. Por qué no hay Repository clásico

Un `ClientRepository` con `findById`, `save` e interfaz inyectable repetiría Drizzle. Hoy hay un solo consumidor: las Server Actions y las páginas. El DAL por agregado deja el SQL en un solo lugar y permite extraer repositorios formales el día que exista API, asistente o tests con persistencia falsa.

## 9. Cómo agregar algo nuevo

1. Si es un valor de catálogo, agrégalo en `constants.ts`.
2. Si es una tabla, actualiza `schema.ts` y genera migración con Drizzle Kit.
3. Crea o amplía el módulo de `src/server`.
4. Reexporta la lectura en `queries.ts` si la usa una página.
5. Expón la escritura en `actions.ts` parseando FormData.
6. No importes `@/db` desde páginas ni componentes.

## 10. Pruebas

```bash
npm test
```

- Unitarias: cifrado de bóveda, checklist de `rediseño`, `ActionResult`.
- Integración: crea un expediente de prueba en la base de `.env.local`, valida pertenencia por `userId`, checklist, timer, horas y bandeja, y borra esos registros al terminar.

Si hay un timer activo, la prueba de integración se detiene para no cerrarlo.

## 11. Límites actuales

- El checklist sigue en JSON; no se puede consultar un paso pendiente con SQL.
- No hay DTOs recortados: las páginas reciben la fila de Drizzle. Los campos cifrados de accesos no se descifran hasta `revealCredential`.
- `search` y `productivity` cruzan varios agregados; viven en módulos de lectura, no en una tabla propia.
