import type { NavGroup, NavItem, Role } from '@/types'

export const navByRole: Record<Role, NavGroup[]> = {
  admin: [
    {
      label: 'Principal',
      items: [
        { label: 'Panel general', to: '/admin', icon: 'space_dashboard' },
        { label: 'Calendario', to: '/admin/calendario', icon: 'calendar_month' },
        { label: 'Mensajes', to: '/admin/mensajes', icon: 'mail', badge: '3' },
      ],
    },
    {
      label: 'Gestión académica',
      items: [
        { label: 'Estudiantes', to: '/admin/estudiantes', icon: 'groups' },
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
        { label: 'Mensajes', to: '/docente/mensajes', icon: 'mail', badge: '2' },
      ],
    },
    {
      label: 'Docencia',
      items: [
        { label: 'Mis cursos', to: '/docente/cursos', icon: 'school' },
        { label: 'Asistencia', to: '/docente/asistencia', icon: 'fact_check' },
        { label: 'Calificaciones', to: '/docente/calificaciones', icon: 'grade' },
        { label: 'Tareas', to: '/docente/tareas', icon: 'assignment', badge: '3' },
      ],
    },
  ],
  portal: [
    {
      label: 'Principal',
      items: [
        { label: 'Inicio', to: '/portal', icon: 'space_dashboard' },
        { label: 'Calendario', to: '/portal/calendario', icon: 'calendar_month' },
        { label: 'Mensajes', to: '/portal/mensajes', icon: 'mail', badge: '1' },
      ],
    },
    {
      label: 'Mi academia',
      items: [
        { label: 'Calificaciones', to: '/portal/calificaciones', icon: 'grade' },
        { label: 'Boletines', to: '/portal/boletines', icon: 'description' },
        { label: 'Asistencia', to: '/portal/asistencia', icon: 'fact_check' },
        { label: 'Tareas', to: '/portal/tareas', icon: 'assignment', badge: '3' },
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
    { label: 'Mensajes', to: '/admin/mensajes', icon: 'mail', badge: '3' },
  ],
  teacher: [
    { label: 'Inicio', to: '/docente', icon: 'space_dashboard' },
    { label: 'Cursos', to: '/docente/cursos', icon: 'school' },
    { label: 'Asistencia', to: '/docente/asistencia', icon: 'fact_check' },
    { label: 'Mensajes', to: '/docente/mensajes', icon: 'mail', badge: '2' },
  ],
  portal: [
    { label: 'Inicio', to: '/portal', icon: 'space_dashboard' },
    { label: 'Notas', to: '/portal/calificaciones', icon: 'grade' },
    { label: 'Tareas', to: '/portal/tareas', icon: 'assignment', badge: '3' },
    { label: 'Mensajes', to: '/portal/mensajes', icon: 'mail', badge: '1' },
  ],
}
