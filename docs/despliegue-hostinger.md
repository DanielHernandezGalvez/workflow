# Despliegue en Hostinger desde GitHub

## Destinos

- UI: [https://work.elcreadorweb.com](https://work.elcreadorweb.com)
- API: [https://api.elcreadorweb.com](https://api.elcreadorweb.com)
- Repo: `DanielHernandezGalvez/workflow`

## Cómo queda cada sitio

- `work.elcreadorweb.com` se publica como app Node.js. Hostinger entra a `web/`, corre `npm run build` y sirve `dist`.
- `api.elcreadorweb.com` se publica como PHP. El `index.php` de la raíz arranca la API.

Cada push a la rama conectada vuelve a desplegar.

## Secretos

`config/env.php` vive en `/home/u815742781/config/env.php`, fuera de `public_html`. No se sube a GitHub.

La base de producción es MySQL en `127.0.0.1`.

## Cron

```
0 8 * * * php /home/u815742781/domains/elcreadorweb.com/public_html/api/cron/send_reminders.php
```

Ajusta la ruta si el clone queda en la raíz del subdominio.

## Primer arranque

1. Conectar GitHub en hPanel si aún no está.
2. Crear la base MySQL e importar `sql/schema.sql` sin la semilla local.
3. Subir `env.php` fuera de `public_html`.
4. Desplegar `api` como PHP y `work` como Node.js/Astro.
5. Abrir `https://work.elcreadorweb.com` y crear el operador con 2FA.
