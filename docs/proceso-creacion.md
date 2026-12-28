# Proceso de creación de Selftrack

Bitácora técnica de cómo Selftrack pasó de una nota de trabajo a una aplicación usable en tablet.

## 1. Idea y problema

El trabajo en Wolf Marketing 360 estaba partido entre WhatsApp, Drive, Hostinger/cPanel, grabaciones de Taqtic, PDFs de avance y la memoria. Hacía falta un expediente por cliente, una pantalla **Hoy** para tablet o ventana estrecha, y un lugar seguro para accesos.

Decisiones de producto tomadas al inicio:

- Un solo usuario.
- Contraseñas en bóveda cifrada, nunca en notas planas.
- La pantalla principal es Hoy, no un dashboard de escritorio.
- El tiempo de cada proyecto se mide en días de calendario y en horas reales.

## 2. Alcance

### Fase 1, usable en el día a día

- Login
- Hoy, clientes y ficha
- Bóveda
- Recursos por link
- Fechas y alertas
- Matriz de prioridades
- Bandeja
- Timer, horas manuales y tecnologías
- Layout PWA para pantalla chica

### Fase 2, incluida en esta entrega

- Juntas con transcripción de Taqtic
- Acuerdos convertidos en tareas
- Gráficas de productividad

### Fuera de esta entrega

- Pusher: no hay colaboración en vivo
- UploadThing: los recursos empiezan como links
- Asistente DeepSeek: queda para cuando el expediente ya tenga datos
- Acceso de colaboradoras, facturación y chat con clientes

## 3. Flujo de pantallas

Navegación inferior: Hoy, Clientes, Matriz, Fechas, Más.

- **Hoy** ordena riesgo, agenda, urgencias, bloqueos y captura rápida.
- **Clientes** abre la ficha con pestañas: Resumen, Accesos, Recursos, Juntas, Tareas.
- **Matriz** mueve tareas de cuadrante con un toque.
- **Fechas** muestra los próximos 30 días.
- **Más** guarda Productividad y Bandeja para no saturar la barra.

## 4. Estructuras de datos

Tablas de Better Auth: `user`, `session`, `account`, `verification`.

Tablas de trabajo:

- `clients`: expediente, WhatsApp, notas, último acceso
- `projects`: sitio, URLs, hosting, estado, checklist, `started_at`, `delivered_at`
- `technologies` y `project_technologies`: stack múltiple por proyecto
- `time_entries`: timer o carga manual
- `credentials`: metadatos visibles y campos cifrados
- `resources`, `meetings`, `tasks`, `dates`, `inbox_items`
- `vault_profiles`: salt y verificador de la frase de bóveda

Las horas viven en el proyecto, no en el cliente, para comparar productividad por sitio.

Campos cifrados: `username_enc`, `password_enc`, `notes_enc`.

## 5. Patrones de diseño

### Producto

- **Expediente por cliente**: todo cuelga de la ficha.
- **Captura rápida**: la bandeja recibe lo que llega por WhatsApp.
- **Eisenhower por toque**: en tablet no se depende de arrastrar.
- **Bóveda con frase aparte**: el login no abre los secretos.
- **Timer por proyecto**: una sola sesión activa.
- **Gráficas honestas**: un proyecto sin fechas u horas no entra al promedio.

### Software

- **Server Components + Server Actions** para leer y mutar.
- **Data Access Layer** en `src/server`, un módulo por agregado.
- **Fachada de lectura** en `src/lib/queries.ts`.
- **Actions delgadas**: parsean FormData, piden sesión y delegan.
- El detalle de capas, tablas y flujos está en `docs/arquitectura.md`.

## 6. Decisiones importantes

- **Next.js App Router** porque la UI es de pantallas y formularios, con Server Actions.
- **Postgres** como base. El plan original apunta a Neon. En esta máquina la sesión de Neon CLI estaba vencida, así que el desarrollo local usa Postgres 16 en Docker, con el mismo esquema y Drizzle. El cambio a Neon es solo `DATABASE_URL`.
- **Better Auth autohospedado** con Drizzle, porque Neon Auth administrado no se pudo activar sin sesión CLI. El contrato de email/contraseña es el que pidió el producto.
- **Drizzle Kit** genera y aplica migraciones. Las migraciones no se hacen a mano.
- **Sin Pusher ni UploadThing** en esta versión.
- **La IA no ve la bóveda**. El asistente quedó fuera de esta entrega.
- **Productividad vive en Más** para cuidar la pantalla chica.
- **Cache Components** se mantiene activo, como viene Next.js 16. Las lecturas de sesión van dentro de `Suspense`.
- **DAL por agregado, sin Repository clásico**: Drizzle ya mapea las tablas. Separar `src/server` evita que páginas y actions hablen SQL, y deja la puerta abierta a una API o al asistente.

## 7. De idea a código

1. Se leyó `trabajo.md` y se cerró el alcance: un usuario, bóveda, tablet.
2. Se creó Next.js, Drizzle, Better Auth y el layout PWA.
3. Se modelaron las tablas y se aplicó la migración `drizzle/0000_faithful_blindfold.sql`.
4. Se construyeron Hoy, clientes y ficha.
5. Se cifró la bóveda con scrypt + AES-256-GCM.
6. Se agregaron fechas, matriz, bandeja, timer y tecnologías.
7. Se agregaron juntas y gráficas.
8. Se conectó Neon y Vercel, con ramas `main`, `pruebas` y `desarrollo`.
9. Se extrajo la capa de acceso a datos por agregado y se documentó en `docs/arquitectura.md`.
10. Tras probar el expediente, Selftrack pasó a un espacio tipo Notion con post-its, campos propios y tiempo por ítem. Se conservaron las fechas.

Cambio respecto al plan: la base de desarrollo local no es Neon todavía, por la sesión CLI vencida. El modelo y el ORM sí son los del plan. Después el desarrollo local pasó a la rama `desarrollo` de Neon.

## 8. Cómo medir después

Para que las gráficas sirvan:

- Cada proyecto necesita fecha de inicio.
- Al entregar, fecha de entrega.
- Horas con timer o carga manual.
- Tecnologías marcadas en la ficha.

Sin esos datos, Productividad muestra el estado vacío en lugar de inventar promedios.
