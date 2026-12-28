# Selftrack

Espacio de trabajo portable para Wolf Marketing 360. Páginas, bases con campos propios, post-its, tiempo de desarrollo y fechas de dominio, hosting, SSL y cobros.

## Arranque local

1. Copia `.env.example` a `.env.local` y completa las variables.
2. Aplica migraciones:

```bash
npx drizzle-kit migrate
npm run dev
```

3. Abre [http://localhost:3000](http://localhost:3000) y crea tu cuenta.

Pruebas:

```bash
npm test
```

## Documentación

- Proceso de creación: [docs/proceso-creacion.md](docs/proceso-creacion.md)
- Arquitectura: [docs/arquitectura.md](docs/arquitectura.md)
