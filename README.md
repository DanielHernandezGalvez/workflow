# Selftrack

Sistema de trabajo personal para Wolf Marketing 360. Pensado para tablet o una ventana estrecha del navegador.

## Qué incluye

- Hoy, clientes, matriz, fechas y bandeja
- Ficha por cliente con accesos, recursos, juntas y tareas
- Bóveda cifrada con frase aparte
- Timer, horas manuales y tecnologías por proyecto
- Gráficas de productividad

## Arranque local

1. Copia `.env.example` a `.env.local` y completa las variables.
2. Levanta Postgres y aplica migraciones:

```bash
npx drizzle-kit migrate
npx tsx src/db/seed.ts
npm run dev
```

3. Abre [http://localhost:3000](http://localhost:3000) y crea tu cuenta.

Pruebas:

```bash
npm test
```

La base prevista es Neon. En local puede usarse Postgres con la misma URL en `DATABASE_URL` y `DATABASE_URL_UNPOOLED`.

## Bóveda

La frase de bóveda es distinta de la contraseña de login. Los accesos se cifran con AES-256-GCM. Al revelar un secreto, se oculta solo a los 15 segundos.

## Documentación

- Proceso de creación: [docs/proceso-creacion.md](docs/proceso-creacion.md)
- Arquitectura, datos y patrones: [docs/arquitectura.md](docs/arquitectura.md)
