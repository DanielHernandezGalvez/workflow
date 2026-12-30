# DevOps Studio

App interna para administrar clientes, bóveda cifrada, tareas, tiempos, renovaciones e ideas. Frontend Astro, API PHP 8 orientada a objetos y MySQL. Pensada para Hostinger.

## Arranque local

1. Copia `config/env.example.php` a `config/env.php` si no existe. Docker ya incluye uno local.
2. Levanta MySQL y la API:

```bash
docker compose up --build
```

3. En otra terminal, arranca la UI:

```bash
cd web
npm install
npm run dev
```

4. Abre [http://localhost:4321](http://localhost:4321). Si no hay operador, crea la cuenta y activa 2FA.

La API local queda en `http://localhost:8080`. Astro reenvía `/api` hacia esa API.

## Pruebas

```bash
docker compose exec api php api/tests/run.php
```

## Documentación

- Bitácora técnica: [docs/bitacora-tecnica.md](docs/bitacora-tecnica.md)
- Arquitectura: [docs/arquitectura.md](docs/arquitectura.md)
- Proceso: [docs/proceso-creacion.md](docs/proceso-creacion.md)
- Spec: [project-design/SPEC.md](project-design/SPEC.md)

## Hostinger

- UI: `https://work.elcreadorweb.com`
- API: `https://api.elcreadorweb.com`
- Guía: [docs/despliegue-hostinger.md](docs/despliegue-hostinger.md)
