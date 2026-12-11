# Schola · Maqueta visual del sistema escolar

Maqueta interactiva de un sistema escolar para el contexto colombiano. Reúne la operación docente, el portal de las familias y la administración institucional en una sola experiencia, con datos de ejemplo y acciones simuladas.

> **Institución demo:** Gimnasio Americano ABC · **Año escolar:** 2026 · **Fecha de la demo:** 18 de marzo de 2026

## Tecnologías

- Vue 3 + Vite + TypeScript
- Vue Router (hash history)
- Tailwind CSS 4 con tokens Material 3
- ApexCharts para gráficas
- Fuentes e iconos locales (`@fontsource-variable/inter`, Playfair Display, Material Symbols)

No hay backend, base de datos, autenticación real, llamadas a API ni generación de PDF. Todo el estado vive en el navegador durante la sesión.

## Cómo ejecutar

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
npm run typecheck  # verificación de tipos
npm run build      # build de producción en dist/
npm run preview    # sirve el build de producción
```

## Acceso a la demo

Abre `/login` o entra directamente a cualquier panel. Desde la barra superior puedes cambiar de perfil con el selector **Demo** (Administrador, Docente, Acudiente) sin recargar la página.

| Perfil | Ruta inicial | Enfoque |
| --- | --- | --- |
| Administrador | `/admin` | Rectoría, gestión académica, finanzas y configuración |
| Docente | `/docente` | Cursos, asistencia, calificaciones y tareas |
| Acudiente | `/portal` | Portal de la familia: notas, boletines, tareas, pagos y perfil |

Rutas destacadas:

- Administración: `/admin/estudiantes`, `/admin/estudiantes/STU-1001`, `/admin/cursos`, `/admin/asistencia`, `/admin/calificaciones`, `/admin/boletines`, `/admin/finanzas`, `/admin/configuracion`
- Docencia: `/docente/cursos`, `/docente/asistencia`, `/docente/calificaciones`, `/docente/tareas`
- Familias: `/portal/calificaciones`, `/portal/boletines`, `/portal/asistencia`, `/portal/tareas`, `/portal/finanzas`, `/portal/perfil`
- Compartidas: `/admin/calendario`, `/admin/mensajes` (y sus equivalentes por perfil)

## Interacciones simuladas

- Cambio de perfil y navegación por rol
- Búsqueda global, notificaciones y menú de usuario
- Registro y edición de estudiantes
- Toma de asistencia y guardado de planillas
- Creación de tareas, calificación y entrega de actividades
- Pago de facturas y descarga de boletines
- Modales, toasts, filtros y estados vacíos

## Estructura

```text
src/
├── components/        # UI base, layout y tarjetas de dominio
├── layouts/           # AppShell con sidebar, topbar y navegación móvil
├── lib/               # formato, navegación y utilidades
├── mocks/             # datos de ejemplo (estudiantes, cursos, tareas, etc.)
├── router/            # rutas por rol y metadatos
├── stores/            # estado reactivo de la demo
├── styles/            # tokens Material 3 y clases compartidas
├── types/             # tipos del dominio
└── views/             # pantallas por rol y compartidas
```

La carpeta `configuraciones-visuales-guia/` conserva las referencias visuales originales y no forma parte del build.
