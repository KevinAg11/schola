import type { NavGroup, NavItem, Role } from '@/types'

export const navByRole: Record<Role, NavGroup[]> = {
  admin: [
    {
      label: 'Principal',
      items: [
        { label: 'Panel general', to: '/admin', icon: 'space_dashboard' },
        { label: 'Calendario', to: '/admin/calendario', icon: 'calendar_month' },
        { label: 'Mensajes', to: '/admin/mensajes', icon: 'mail' },
      ],
    },
    {
      label: 'Gestión académica',
      items: [
        { label: 'Estudiantes', to: '/admin/estudiantes', icon: 'groups' },
        { label: 'Inscripción', to: '/admin/estudiantes/inscripcion', icon: 'assignment', child: true },
        { label: 'Prematrícula', to: '/admin/estudiantes/prematricula', icon: 'pending_actions', child: true },
        { label: 'Matrícula', to: '/admin/estudiantes/matricula', icon: 'how_to_reg', child: true },
        { label: 'Cursos y secciones', to: '/admin/cursos', icon: 'school' },
        { label: 'Asistencia', to: '/admin/asistencia', icon: 'fact_check' },
      ],
    },
    {
      label: 'Académico',
      items: [
        { label: 'Calificaciones', to: '/admin/calificaciones', icon: 'grade' },
        { label: 'Boletines', to: '/admin/boletines', icon: 'description' },
      ],
    },
    {
      label: 'Administración',
      items: [
        { label: 'Finanzas', to: '/admin/finanzas', icon: 'payments' },
        { label: 'Configuración', to: '/admin/configuracion', icon: 'settings' },
      ],
    },
  ],
  teacher: [
    {
      label: 'Principal',
      items: [
        { label: 'Panel general', to: '/docente', icon: 'space_dashboard' },
        { label: 'Calendario', to: '/docente/calendario', icon: 'calendar_month' },
        { label: 'Mensajes', to: '/docente/mensajes', icon: 'mail' },
      ],
    },
    {
      label: 'Docencia',
      items: [
        { label: 'Mis cursos', to: '/docente/cursos', icon: 'school' },
        { label: 'Asistencia', to: '/docente/asistencia', icon: 'fact_check' },
        { label: 'Calificaciones', to: '/docente/calificaciones', icon: 'grade' },
        { label: 'Tareas', to: '/docente/tareas', icon: 'assignment' },
      ],
    },
  ],
  portal: [
    {
      label: 'Principal',
      items: [
        { label: 'Inicio', to: '/portal', icon: 'space_dashboard' },
        { label: 'Calendario', to: '/portal/calendario', icon: 'calendar_month' },
        { label: 'Mensajes', to: '/portal/mensajes', icon: 'mail' },
      ],
    },
    {
      label: 'Mi academia',
      items: [
        { label: 'Calificaciones', to: '/portal/calificaciones', icon: 'grade' },
        { label: 'Boletines', to: '/portal/boletines', icon: 'description' },
        { label: 'Asistencia', to: '/portal/asistencia', icon: 'fact_check' },
        { label: 'Tareas', to: '/portal/tareas', icon: 'assignment' },
      ],
    },
    {
      label: 'Cuenta',
      items: [
        { label: 'Estado de cuenta', to: '/portal/finanzas', icon: 'payments' },
        { label: 'Perfil del estudiante', to: '/portal/perfil', icon: 'person' },
      ],
    },
  ],
}

export const mobileNavByRole: Record<Role, NavItem[]> = {
  admin: [
    { label: 'Inicio', to: '/admin', icon: 'space_dashboard' },
    { label: 'Estudiantes', to: '/admin/estudiantes', icon: 'groups' },
    { label: 'Asistencia', to: '/admin/asistencia', icon: 'fact_check' },
    { label: 'Mensajes', to: '/admin/mensajes', icon: 'mail' },
  ],
  teacher: [
    { label: 'Inicio', to: '/docente', icon: 'space_dashboard' },
    { label: 'Cursos', to: '/docente/cursos', icon: 'school' },
    { label: 'Asistencia', to: '/docente/asistencia', icon: 'fact_check' },
    { label: 'Mensajes', to: '/docente/mensajes', icon: 'mail' },
  ],
  portal: [
    { label: 'Inicio', to: '/portal', icon: 'space_dashboard' },
    { label: 'Notas', to: '/portal/calificaciones', icon: 'grade' },
    { label: 'Tareas', to: '/portal/tareas', icon: 'assignment' },
    { label: 'Mensajes', to: '/portal/mensajes', icon: 'mail' },
  ],
}

/**
 * Navegación para sesiones reales de estudiante y acudiente. Comparten las
 * mismas rutas del portal, pero cambian las etiquetas de su cuenta.
 */
export const portalNavByAccountRole: Record<'student' | 'guardian', NavGroup[]> = {
  student: [
    {
      label: 'Principal',
      items: [
        { label: 'Inicio', to: '/portal', icon: 'space_dashboard' },
        { label: 'Calendario', to: '/portal/calendario', icon: 'calendar_month' },
        { label: 'Mensajes', to: '/portal/mensajes', icon: 'mail' },
      ],
    },
    {
      label: 'Mi academia',
      items: [
        { label: 'Mis notas', to: '/portal/calificaciones', icon: 'grade' },
        { label: 'Mis boletines', to: '/portal/boletines', icon: 'description' },
        { label: 'Mi asistencia', to: '/portal/asistencia', icon: 'fact_check' },
        { label: 'Mis tareas', to: '/portal/tareas', icon: 'assignment' },
      ],
    },
    {
      label: 'Cuenta',
      items: [
        { label: 'Mi perfil', to: '/portal/perfil', icon: 'person' },
        { label: 'Mis datos de inscripción', to: '/portal/inscripcion', icon: 'assignment' },
      ],
    },
  ],
  guardian: [
    {
      label: 'Principal',
      items: [
        { label: 'Inicio', to: '/portal', icon: 'space_dashboard' },
        { label: 'Calendario', to: '/portal/calendario', icon: 'calendar_month' },
        { label: 'Mensajes', to: '/portal/mensajes', icon: 'mail' },
      ],
    },
    {
      label: 'Mi academia',
      items: [
        { label: 'Notas del estudiante', to: '/portal/calificaciones', icon: 'grade' },
        { label: 'Boletines', to: '/portal/boletines', icon: 'description' },
        { label: 'Asistencia', to: '/portal/asistencia', icon: 'fact_check' },
        { label: 'Tareas', to: '/portal/tareas', icon: 'assignment' },
      ],
    },
    {
      label: 'Cuenta',
      items: [
        { label: 'Estado de cuenta', to: '/portal/finanzas', icon: 'payments' },
        { label: 'Mi perfil', to: '/portal/perfil', icon: 'person' },
        { label: 'Proceso de inscripción', to: '/portal/inscripcion', icon: 'assignment' },
      ],
    },
  ],
}

export const portalMobileNavByAccountRole: Record<'student' | 'guardian', NavItem[]> = {
  student: [
    { label: 'Inicio', to: '/portal', icon: 'space_dashboard' },
    { label: 'Notas', to: '/portal/calificaciones', icon: 'grade' },
    { label: 'Tareas', to: '/portal/tareas', icon: 'assignment' },
    { label: 'Perfil', to: '/portal/perfil', icon: 'person' },
    { label: 'Inscripción', to: '/portal/inscripcion', icon: 'assignment' },
  ],
  guardian: [
    { label: 'Inicio', to: '/portal', icon: 'space_dashboard' },
    { label: 'Notas', to: '/portal/calificaciones', icon: 'grade' },
    { label: 'Tareas', to: '/portal/tareas', icon: 'assignment' },
    { label: 'Perfil', to: '/portal/perfil', icon: 'person' },
    { label: 'Inscripción', to: '/portal/inscripcion', icon: 'assignment' },
  ],
}
