# Schola · Sistema escolar

Sistema escolar para el contexto colombiano. Reúne la operación docente, el portal de las familias y la administración institucional en una sola experiencia. Solo se muestra la información registrada en el backend; las pantallas sin integración conservan su estructura con estados vacíos.

## Tecnologías

- Vue 3 + Vite + TypeScript
- Vue Router (hash history)
- Tailwind CSS 4 con tokens Material 3
- ApexCharts para gráficas
- Fuentes e iconos locales (`@fontsource-variable/inter`, Playfair Display, Material Symbols)

El inicio de sesión real, los datos personales y familiares (`/misdatos`, `/mifamilia`) y la inscripción de estudiantes con su acudiente se conectan al backend local de Laravel, que también expone el módulo de psicología. Los módulos académicos, financieros y de mensajería aún no están conectados: muestran estados vacíos en lugar de datos de ejemplo. No hay generación real de PDF.


## Cómo ejecutar

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
npm run typecheck  # verificación de tipos
npm run build      # build de producción en dist/
npm run preview    # sirve el build de producción
```

Para usar los flujos conectados, iniciar Laravel en `http://127.0.0.1:8000` y Vite en `http://127.0.0.1:5173`; usar siempre el mismo host (no alternar `localhost` y `127.0.0.1`). El proxy `/backend` es únicamente de desarrollo. En local, los códigos enviados por el backend se consultan en Mailpit. No usar datos personales reales: el backend de pruebas puede guardar altas en Supabase. No se requiere Axios ni acceso directo del navegador a Supabase.

El acceso con contraseña es solo para la administración. Estudiantes y acudientes ingresan con su tipo y número de documento y reciben un código de un solo uso por correo. La inscripción conectada está en `/admin/estudiantes` y requiere una sesión real de Administrador: en una sola operación crea el estudiante, su acudiente principal, las cuentas sin contraseña y el vínculo familiar. Ambos pueden iniciar sesión con su documento; el código del estudiante llega al correo del acudiente. Las inscripciones se listan durante la sesión actual del navegador; el listado institucional persistente y las pantallas académicas siguen pendientes de integración.

## Acceso

Abre `/login`. La administración entra con correo y contraseña. Estudiantes y acudientes entran con su tipo y número de documento y reciben un código de un solo uso en el correo del acudiente. Los permisos provienen del servidor.

Con una sesión real de Administrador, la aplicación muestra la inscripción de estudiantes. Las demás pantallas se conservan como referencia visual, pero no son accesibles con sesiones reales hasta integrar sus datos:

| Perfil | Ruta de referencia | Enfoque |
| --- | --- | --- |
| Administrador | `/admin` | Rectoría, gestión académica, finanzas y configuración |
| Docente | `/docente` | Cursos, asistencia, calificaciones y tareas |
| Acudiente | `/portal` | Portal de la familia: notas, boletines, tareas, pagos y perfil |

Las pantallas sin integración muestran estados vacíos y sus acciones informan que el módulo no está conectado; no simulan guardados ni datos.

Rutas de referencia:

- Administración: `/admin/estudiantes`, `/admin/cursos`, `/admin/asistencia`, `/admin/calificaciones`, `/admin/boletines`, `/admin/finanzas`, `/admin/configuracion`
- Docencia: `/docente/cursos`, `/docente/asistencia`, `/docente/calificaciones`, `/docente/tareas`
- Familias: `/portal/calificaciones`, `/portal/boletines`, `/portal/asistencia`, `/portal/tareas`, `/portal/finanzas`, `/portal/perfil`
- Compartidas: `/admin/calendario`, `/admin/mensajes` (y sus equivalentes por perfil)

## Funcionalidad conectada

- Inicio de sesión con OTP para estudiantes y acudientes; contraseña para administración
- Consulta y edición de datos personales (`/misdatos`) y familiares (`/mifamilia`)
- Inscripción de estudiante y acudiente principal en una sola operación
- Navegación por rol y redirección según los permisos del servidor
- Estados vacíos y avisos de módulo sin conexión en las pantallas pendientes de integración

## Estructura

```text
src/
├── components/        # UI base, layout y tarjetas de dominio
├── layouts/           # AppShell con sidebar, topbar y navegación móvil
├── lib/               # API, formato, navegación y utilidades
├── router/            # rutas por rol y metadatos
├── stores/            # sesión, cuenta y estado visual
├── styles/            # tokens Material 3 y clases compartidas
├── types/             # tipos del dominio
└── views/             # pantallas por rol y compartidas
```

La carpeta `configuraciones-visuales-guia/` conserva las referencias visuales originales y no forma parte del build.
