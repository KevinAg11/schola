import { createRouter, createWebHashHistory } from 'vue-router'
import type { Role } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { roleHome } from '@/lib/format'
import { homeFor, restoreSession, roleFor, session } from '@/stores/session'
import AppShell from '@/layouts/AppShell.vue'

const AdminDashboard = () => import('@/views/admin/AdminDashboard.vue')
const StudentsView = () => import('@/views/admin/StudentsView.vue')
const CoursesView = () => import('@/views/admin/CoursesView.vue')
const AttendanceView = () => import('@/views/shared/AttendanceView.vue')
const GradesView = () => import('@/views/shared/GradesView.vue')
const ReportCardsView = () => import('@/views/shared/ReportCardsView.vue')
const CalendarView = () => import('@/views/shared/CalendarView.vue')
const MessagesView = () => import('@/views/shared/MessagesView.vue')
const FinanceView = () => import('@/views/shared/FinanceView.vue')
const SettingsView = () => import('@/views/admin/SettingsView.vue')
const TeacherDashboard = () => import('@/views/teacher/TeacherDashboard.vue')
const TeacherCoursesView = () => import('@/views/teacher/TeacherCoursesView.vue')
const TeacherTasksView = () => import('@/views/teacher/TeacherTasksView.vue')
const PortalDashboard = () => import('@/views/portal/PortalDashboard.vue')
const PortalTasksView = () => import('@/views/portal/PortalTasksView.vue')
const PortalProfileView = () => import('@/views/portal/PortalProfileView.vue')
const EnrollmentView = () => import('@/views/portal/EnrollmentView.vue')
const LoginView = () => import('@/views/auth/LoginView.vue')
const NotFoundView = () => import('@/views/NotFoundView.vue')
const MySessionView = () => import('@/views/auth/MySessionView.vue')

declare module 'vue-router' {
  interface RouteMeta {
    role?: Role
    title?: string
    section?: string
  }
}

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { title: 'Iniciar sesión' },
    },
    { path: '/mi-sesion', name: 'my-session', component: MySessionView, meta: { title: 'Mi sesión' } },
    {
      path: '/',
      component: AppShell,
      redirect: '/login',
      children: [
        { path: 'admin', name: 'admin-dashboard', component: AdminDashboard, meta: { role: 'admin', title: 'Panel general', section: 'Principal' } },
        { path: 'admin/estudiantes', name: 'students', component: StudentsView, meta: { role: 'admin', title: 'Estudiantes', section: 'Gestión académica' } },
        { path: 'admin/estudiantes/:seccion(inscripcion|prematricula|matricula)', name: 'students-enrollment', component: StudentsView, meta: { role: 'admin', title: 'Proceso de estudiantes', section: 'Gestión académica' } },
        { path: 'admin/cursos', name: 'courses', component: CoursesView, meta: { role: 'admin', title: 'Cursos y secciones', section: 'Gestión académica' } },
        { path: 'admin/asistencia', name: 'admin-attendance', component: AttendanceView, meta: { role: 'admin', title: 'Asistencia', section: 'Gestión académica' } },
        { path: 'admin/calificaciones', name: 'admin-grades', component: GradesView, meta: { role: 'admin', title: 'Calificaciones', section: 'Académico' } },
        { path: 'admin/boletines', name: 'admin-reports', component: ReportCardsView, meta: { role: 'admin', title: 'Boletines', section: 'Académico' } },
        { path: 'admin/calendario', name: 'admin-calendar', component: CalendarView, meta: { role: 'admin', title: 'Calendario', section: 'Principal' } },
        { path: 'admin/mensajes', name: 'admin-messages', component: MessagesView, meta: { role: 'admin', title: 'Mensajes', section: 'Principal' } },
        { path: 'admin/finanzas', name: 'admin-finance', component: FinanceView, meta: { role: 'admin', title: 'Finanzas', section: 'Administración' } },
        { path: 'admin/configuracion', name: 'admin-settings', component: SettingsView, meta: { role: 'admin', title: 'Configuración', section: 'Administración' } },

        { path: 'docente', name: 'teacher-dashboard', component: TeacherDashboard, meta: { role: 'teacher', title: 'Panel general', section: 'Principal' } },
        { path: 'docente/cursos', name: 'teacher-courses', component: TeacherCoursesView, meta: { role: 'teacher', title: 'Mis cursos', section: 'Docencia' } },
        { path: 'docente/asistencia', name: 'teacher-attendance', component: AttendanceView, meta: { role: 'teacher', title: 'Asistencia', section: 'Docencia' } },
        { path: 'docente/calificaciones', name: 'teacher-grades', component: GradesView, meta: { role: 'teacher', title: 'Calificaciones', section: 'Docencia' } },
        { path: 'docente/tareas', name: 'teacher-tasks', component: TeacherTasksView, meta: { role: 'teacher', title: 'Tareas', section: 'Docencia' } },
        { path: 'docente/calendario', name: 'teacher-calendar', component: CalendarView, meta: { role: 'teacher', title: 'Calendario', section: 'Principal' } },
        { path: 'docente/mensajes', name: 'teacher-messages', component: MessagesView, meta: { role: 'teacher', title: 'Mensajes', section: 'Principal' } },

        { path: 'portal', name: 'portal-dashboard', component: PortalDashboard, meta: { role: 'portal', title: 'Inicio', section: 'Principal' } },
        { path: 'portal/calificaciones', name: 'portal-grades', component: GradesView, meta: { role: 'portal', title: 'Calificaciones', section: 'Mi academia' } },
        { path: 'portal/boletines', name: 'portal-reports', component: ReportCardsView, meta: { role: 'portal', title: 'Boletines', section: 'Mi academia' } },
        { path: 'portal/asistencia', name: 'portal-attendance', component: AttendanceView, meta: { role: 'portal', title: 'Asistencia', section: 'Mi academia' } },
        { path: 'portal/tareas', name: 'portal-tasks', component: PortalTasksView, meta: { role: 'portal', title: 'Tareas', section: 'Mi academia' } },
        { path: 'portal/calendario', name: 'portal-calendar', component: CalendarView, meta: { role: 'portal', title: 'Calendario', section: 'Principal' } },
        { path: 'portal/mensajes', name: 'portal-messages', component: MessagesView, meta: { role: 'portal', title: 'Mensajes', section: 'Principal' } },
        { path: 'portal/finanzas', name: 'portal-finance', component: FinanceView, meta: { role: 'portal', title: 'Estado de cuenta', section: 'Cuenta' } },
        { path: 'portal/perfil', name: 'portal-profile', component: PortalProfileView, meta: { role: 'portal', title: 'Mi perfil', section: 'Cuenta' } },
        { path: 'portal/inscripcion', name: 'portal-enrollment', component: EnrollmentView, meta: { role: 'portal', title: 'Proceso de inscripción', section: 'Cuenta' } },
      ],
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: 'Página no encontrada' } },
  ],
})

router.beforeEach(async (to) => {
  document.title = to.meta.title ? `${to.meta.title} · Schola` : 'Schola-Web · Sistema escolar'

  const { state } = useDemoStore()
  await restoreSession()

  if (session.identity) {
    const role = roleFor()
    if (to.name === 'login' || to.path === '/') return homeFor()

    if (role === 'admin') {
      if (to.path.startsWith('/admin')) return undefined
      return '/admin/estudiantes'
    }

    if (role === 'student' || role === 'guardian') {
      if (to.path === '/portal' || to.path.startsWith('/portal/')) return undefined
      return '/portal'
    }

    // Docentes y cuentas sin clasificación siguen en el resumen de sesión.
    return to.name === 'my-session' ? undefined : '/mi-sesion'
  }

  if (!state.loggedIn && to.name !== 'login') return { name: 'login' }
  if (to.name === 'my-session') return { name: 'login' }
  if (state.loggedIn && to.name === 'login') return roleHome(state.role)
})

export default router
