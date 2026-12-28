# Arquitectura de Selftrack

Espacio de trabajo tipo Notion, portable en tablet, con campos propios, post-its, tiempo por ítem y fechas de dominio, hosting, SSL y cobros.

## 1. Objetivo

Selftrack deja de ser un expediente rígido por cliente. Ahora es un espacio con páginas y bases de datos. Cada base tiene campos que el usuario crea. El trabajo diario ocurre en post-its: se mueven de columna, se marcan hechos y acumulan tiempo de desarrollo.

## 2. Capas

```
Pantallas (Server Components)
  ├─ lecturas  → src/lib/queries.ts → src/server/*
  └─ escrituras → src/app/actions.ts → src/server/*

src/server/*  →  Drizzle  →  Postgres
```

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| UI | `src/app`, `src/components` | Espacio, tablero, tiempo, fechas |
| Actions | `src/app/actions.ts` | Sesión, FormData, revalidate |
| Lecturas | `src/lib/queries.ts` | Fachada del DAL |
| DAL | `src/server` | Páginas, bases, filas, timer, fechas |
| Persistencia | `src/db` | Schema, pool y migraciones |

## 3. Modelo de datos

- `pages`: título, icono, notas
- `databases`: nombre y página dueña
- `properties`: campo de una base (`title`, `text`, `number`, `select`, `date`, `checkbox`, `url`, `time`)
- `property_options`: columnas de un select
- `rows`: un post-it
- `row_values`: valor de un campo
- `time_entries`: timer o carga manual, ligado a `row_id`
- `dates`: vencimientos, sin cliente

Al entrar, `ensureWorkspace` crea la página Espacio y la base Sitios Wolf si el usuario todavía no tiene nada.

Campos iniciales de una base: Título, Estado (Por hacer, Haciendo, Hecho), Hecho, Tiempo, Fecha límite.

## 4. Pantallas

- `/espacio`: páginas y bases
- `/bases/[id]`: post-its, tabla y campos
- `/tablero`: abre la primera base
- `/tiempo`: timer activo y horas
- `/fechas`: próximos 30 días
- `/mas`: cuenta

En tablet el post-it cambia de columna con un toque. Play/pausa registra tiempo. Marcar hecho mueve la tarjeta a Hecho.

## 5. Pruebas

```bash
npm test
```

Cubren catálogos, alta de campos, post-its, timer y fechas.

## 6. Fuera de esta entrega

- Editor de bloques
- Export JSON
- Bóveda y expediente de cliente
- Colaboración en vivo
