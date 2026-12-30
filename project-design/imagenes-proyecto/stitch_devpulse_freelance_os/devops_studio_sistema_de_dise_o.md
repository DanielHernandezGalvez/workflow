---
name: "DevOps Studio — Sistema de Diseño"
description: "Sistema de diseño en modo oscuro de alta densidad informativa para la plataforma SaaS de productividad y gestión freelance de desarrollo web."
---

## Overview

**DevOps Studio** es una aplicación web SaaS de productividad, bóveda técnica y gestión operativa diseñada para desarrolladores web freelance que crean sitios y brindan mantenimiento continuo a clientes. Su personalidad visual es **precisa, silenciosa y de alta densidad útil**, inspirada en herramientas de ingeniería modernas como Linear, Raycast y Vercel Dashboard.

La interfaz prioriza la legibilidad prolongada en sesiones de trabajo extensas mediante un modo oscuro profundo por defecto, jerarquía tipográfica clara con números tabulares para cronómetros, fechas y montos, y superficies delimitadas por bordes sutiles en lugar de sombras pesadas.

## Colors

La paleta se construye sobre neutros grafito profundos (`#0D0E12` para el lienzo base y `#15171E` para tarjetas y contenedores) separados por bordes sutiles de 1px (`#262934`). El acento principal es un índigo eléctrico (`#6366F1`) reservado para estados activos, foco de teclado, indicadores de progreso y gráficas, acompañado de un tono primario accesible (`#4F46E5`) para botones de acción principal con texto blanco.

Los colores semánticos comunican estado operativo de forma inequívoca (nunca decorativa):
- **Verde (`success`)**: cliente activo, dominio/hosting vigente, tarea completada o tiempo facturable.
- **Ámbar (`warning`)**: renovaciones próximas a vencer (ventana de 30 días) o tareas en pruebas/revisión.
- **Rojo (`danger`)**: renovaciones vencidas, alertas críticas o desviación negativa de horas.

```yaml
colors:
  accent: "#6366F1"
  accent-text: "#8083FF"
  primary: "#4F46E5"
  on-primary: "#FFFFFF"
  primary-container: "#2F2EBE"
  on-primary-container: "#E1E0FF"
  surface: "#0D0E12"
  surface-container-low: "#12131A"
  surface-container: "#15171E"
  surface-container-high: "#1C1F29"
  surface-container-highest: "#262934"
  on-surface: "#F0F0FA"
  on-surface-variant: "#AAAAB4"
  outline: "#8F9099"
  outline-variant: "#262934"
  success: "#21C45D"
  on-success: "#002109"
  success-container: "#003915"
  on-success-container: "#6BFF8F"
  warning: "#EE9800"
  on-warning: "#2A1700"
  warning-container: "#472A00"
  on-warning-container: "#FFDDB8"
  danger: "#FF5451"
  on-danger: "#410004"
  danger-container: "#68000A"
  on-danger-container: "#FFB3AD"
```

## Typography

Se utiliza **Inter** como fuente sans-serif geométrica única para encabezados y cuerpo de texto, aprovechando `tabular-nums` en cronómetros, fechas, duraciones y montos financieros para mantener alineación vertical perfecta en tablas y tarjetas KPI. **Space Mono** se emplea en códigos 2FA, contraseñas reveladas en la bóveda, rutas técnicas y fragmentos JSON/SQL.

```yaml
typography:
  display-md:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.1px
  title-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

La aplicación utiliza un **shell de escritorio persistente** optimizado para viewports de `1280px` o más:
- **Barra lateral izquierda fija** (`240px` expandida, colapsable) con navegación principal, estado del espacio de trabajo y acceso rápido al perfil/bloqueo de sesión.
- **Barra superior (`56px`)** con buscador global (`Ctrl+K`), botón de captura rápida (`+ Nueva idea`) y widget compacto de **cronómetro activo** visible en todas las pantallas autenticadas.
- **Área de contenido fluida** con rejilla de 12 columnas, márgenes de `24px` y separación uniforme sobre una escala base de `4px` / `8px`.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  section: 40px
```

## Elevation & Depth

Estrategia de **bordes sutiles de bajo contraste** (`Low-contrast outlines`) combinada con capas tonales (`#0D0E12` → `#15171E` → `#1C1F29`). No se utilizan sombras difusas ni desenfoques decorativos sobre tarjetas estándar; la jerarquía visual se logra mediante contraste de superficie y bordes de `1px` en `#262934`. Los elementos flotantes (widget de cronómetro activo, paleta de comandos `Ctrl+K`, menús contextuales) emplean un borde definido y elevación tonal clara.

## Shapes

Esquinas técnicas y contenidas, alineadas con herramientas de productividad de ingeniería. Tarjetas y contenedores utilizan `8px` (`DEFAULT`), botones e inputs `6px` (`sm`), badges y píldoras de estado `9999px` (`full`) o `6px` (`sm`) para etiquetas de categoría.

```yaml
rounded:
  xs: 4px
  sm: 6px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Transiciones rápidas y secas que transmiten inmediatez operativa. Los cambios de estado en botones, filas de tabla y switches ocurren en `100ms`; la apertura de paneles laterales o pestañas en `180ms`. Se animan únicamente `opacity`, `transform` y color.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tono**: Directo, técnico y profesional en español neutro. Sin adjetivos de marketing ni frases de relleno.
- **Mayúsculas**: Tipo oración (*Sentence case*) en títulos, botones y pestañas.
- **Acciones**: Verbos concretos orientados al resultado (`+ Nuevo cliente`, `Convertir en tarea`, `Marcar como renovado`, `Exportar respaldo SQL`).
- **Números y fechas**: Formato tabular (`tabular-nums`) obligatorio para cronómetros (`01:42:18`), horas (`14.5 h / 20 h`), montos (`$180 USD` o `$3,400 MXN`) y fechas cortas (`28 Dic`, `En 4 días`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
