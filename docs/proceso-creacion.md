# Proceso de creación

Bitácora de producto. El detalle técnico vivo está en [bitacora-tecnica.md](bitacora-tecnica.md).

## Etapas anteriores

1. Selftrack nació como expediente de clientes, bóveda, matriz y fechas, en Next.js + Neon.
2. Después pasó a un espacio tipo Notion con post-its y tiempo por ítem.
3. Esa versión no resultó práctica para el trabajo diario.

## Etapa actual

Se reemplazó el stack por DevOps Studio, según `project-design/SPEC.md` y las pantallas de Stitch.

Decisiones de esta etapa:

- Hostinger: Astro estático, PHP y MySQL
- Datos limpios, sin migrar el espacio Notion
- 2FA desde el primer corte
- API en POO: controlador, servicio, repositorio y entidad
- Documento vivo de estructuras y patrones

## Siguiente

Verificar el corte local y desplegar en Hostinger cuando el MCP esté conectado.
