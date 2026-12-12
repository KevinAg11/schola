# Schola · Maqueta visual del sistema escolar

Maqueta interactiva de un sistema escolar para el contexto colombiano. Reúne la operación docente, el portal de las familias y la administración institucional en una sola experiencia, con datos de ejemplo y acciones simuladas.

> **Institución demo:** Gimnasio Americano ABC · **Año escolar:** 2026 · **Fecha de la demo:** 18 de marzo de 2026

## Tecnologías

- Vue 3 + Vite + TypeScript
- Vue Router (hash history)
- Tailwind CSS 4 con tokens Material 3
- ApexCharts para gráficas
- Fuentes e iconos locales (`@fontsource-variable/inter`, Playfair Display, Material Symbols)

La maqueta conserva datos de ejemplo y acciones simuladas. El inicio de sesión real y el alta básica de estudiantes se conectan al backend local de Laravel; el resto de módulos sigue siendo demostrativo. No hay generación real de PDF.

## Cómo ejecutar

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
npm run typecheck  # verificación de tipos
npm run build      # build de producción en dist/
npm run preview    # sirve el build de producción
```

Para usar los flujos conectados, iniciar Laravel en `http://127.0.0.1:8000` y Vite en `http://127.0.0.1:5173`; usar siempre el mismo host (no alternar `localhost` y `127.0.0.1`). El proxy `/backend` es únicamente de desarrollo. En local, los códigos enviados por el backend se consultan en Mailpit. No usar datos personales reales: el backend de pruebas puede guardar altas en Supabase. No se requiere Axios ni acceso directo del navegador a Supabase.

El acceso con contraseña es solo para el administrador de pruebas; el resto solicita un código con tipo/número de documento. La pestaña de demostración permite explorar pantallas simuladas sin permisos reales. El alta conectada está en `/admin/estudiantes` y requiere una sesión real de Administrador: registra persona y la clasifica como estudiante, **sin crear cuenta, familiares ni inscripción**. Si falla el segundo paso, la interfaz conserva el ID de persona para reintentar la clasificación sin duplicar el registro (solo mientras la página siga abierta). El flujo actual de `/altainscripcion` crea un estudiante nuevo: antes de inscribir a uno de estos estudiantes registrados hará falta adaptar el backend para reutilizarlo. El listado institucional y las pantallas académicas siguen pendientes de integración.

## Acceso a la demo

Abre `/login`. Con una sesión real, los permisos provienen del servidor y el selector **Demo** no está disponible. Sin sesión real puedes entrar en la maqueta mediante los botones de demostración.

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
