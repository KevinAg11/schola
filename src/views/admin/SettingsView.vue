<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useDemoStore } from '@/stores/demo'
import { institution } from '@/mocks/data'
import { formatDateNumeric } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const tabs = [
  { id: 'institucion', label: 'Institución', icon: 'domain' },
  { id: 'academico', label: 'Académico', icon: 'school' },
  { id: 'usuarios', label: 'Usuarios y roles', icon: 'manage_accounts' },
  { id: 'notificaciones', label: 'Notificaciones', icon: 'notifications' },
  { id: 'seguridad', label: 'Seguridad', icon: 'shield' },
] as const

const tab = ref<(typeof tabs)[number]['id']>('institucion')
const saving = ref(false)

const settings = reactive({
  institution: {
    name: institution.name,
    shortName: institution.shortName,
    nit: '901.245.880-3',
    address: institution.address,
    city: institution.city,
    phone: institution.phone,
    email: institution.email,
    motto: institution.motto,
    website: 'www.gimnasioabc.edu.co',
  },
  academic: {
    year: 2026,
    scaleMin: 1.0,
    scaleMax: 5.0,
    passingGrade: 3.5,
    periods: 4,
    maxStudents: 32,
    schedule: 'Jornada mañana · 7:00 a. m. – 3:00 p. m.',
    attendanceGoal: 95,
  },
  flags: {
    autoAttendance: true,
    gradeApproval: true,
    familyPortal: true,
    onlinePayments: true,
    reportCards: true,
    publicCalendar: false,
  },
  notifications: {
    email: true,
    push: true,
    attendance: true,
    finance: true,
    grades: true,
    weekly: false,
    messages: true,
    events: true,
  },
  security: {
    twoFactor: true,
    sessionTimeout: '30 minutos',
    passwordPolicy: 'Fuerte',
    auditLog: true,
    loginAlerts: true,
  },
})

const notificationOptions = [
  { key: 'email', title: 'Correo electrónico', detail: 'Resumen diario y alertas importantes al correo institucional.', icon: 'mail' },
  { key: 'push', title: 'Notificaciones push', detail: 'Avisos inmediatos en el navegador y dispositivos móviles.', icon: 'notifications_active' },
  { key: 'attendance', title: 'Alertas de asistencia', detail: 'Avisar cuando un estudiante falte o acumule retardos.', icon: 'fact_check' },
  { key: 'finance', title: 'Pagos y cartera', detail: 'Notificar pagos recibidos y facturas próximas a vencer.', icon: 'payments' },
  { key: 'grades', title: 'Calificaciones', detail: 'Informar cuando se publiquen nuevas notas o boletines.', icon: 'grade' },
  { key: 'messages', title: 'Mensajes directos', detail: 'Avisar sobre nuevas conversaciones y respuestas.', icon: 'forum' },
  { key: 'events', title: 'Eventos y calendario', detail: 'Recordatorios de reuniones y actividades institucionales.', icon: 'event' },
  { key: 'weekly', title: 'Resumen semanal', detail: 'Informe consolidado cada viernes a las 5:00 p. m.', icon: 'summarize' },
] as const

const roleFlags = [
  { key: 'autoAttendance', title: 'Tomar asistencia automática', detail: 'Marcar presentes por defecto al abrir la planilla.', icon: 'fact_check' },
  { key: 'gradeApproval', title: 'Aprobación de notas', detail: 'Coordinación revisa y aprueba las notas antes de publicarlas.', icon: 'verified' },
  { key: 'familyPortal', title: 'Portal de familias', detail: 'Permitir el acceso de acudientes a notas, asistencia y pagos.', icon: 'family_restroom' },
  { key: 'onlinePayments', title: 'Pagos en línea', detail: 'Habilitar pagos por PSE, tarjeta y billeteras digitales.', icon: 'payments' },
  { key: 'reportCards', title: 'Boletines digitales', detail: 'Generar boletines automáticos al cierre de cada periodo.', icon: 'description' },
  { key: 'publicCalendar', title: 'Calendario público', detail: 'Mostrar el calendario institucional en el sitio web.', icon: 'public' },
] as const

const users = [
  { name: 'Mariana Restrepo', email: 'm.restrepo@gimnasioabc.edu.co', role: 'Rectora', status: 'Activo', lastAccess: '2026-03-18' },
  { name: 'Carlos Mendoza', email: 'c.mendoza@gimnasioabc.edu.co', role: 'Docente', status: 'Activo', lastAccess: '2026-03-18' },
  { name: 'Laura Cifuentes', email: 'l.cifuentes@gimnasioabc.edu.co', role: 'Docente', status: 'Activo', lastAccess: '2026-03-17' },
  { name: 'Paula Andrea Rojas', email: 'paula.rojas@correo.com', role: 'Acudiente', status: 'Activo', lastAccess: '2026-03-17' },
  { name: 'Andrés Salgado', email: 'a.salgado@gimnasioabc.edu.co', role: 'Coordinador', status: 'Invitado', lastAccess: '—' },
]

const inviteOpen = ref(false)
const inviteForm = reactive({ name: '', email: '', role: 'Docente' })

function saveSettings(section: string) {
  saving.value = true
  window.setTimeout(() => {
    saving.value = false
    showToast('Configuración guardada', `Los cambios de ${section} se guardaron en la maqueta.`, 'success')
  }, 500)
}

function sendInvite() {
  if (!inviteForm.name.trim() || !inviteForm.email.trim()) {
    showToast('Datos incompletos', 'Escribe el nombre y el correo para enviar la invitación.', 'warning')
    return
  }
  inviteOpen.value = false
  showToast('Invitación enviada', `Se envió una invitación simulada a ${inviteForm.email}.`, 'success')
  inviteForm.name = ''
  inviteForm.email = ''
}

function dangerAction(label: string) {
  showToast(label, 'Esta acción es solo visual y no afecta datos reales.', 'warning')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Configuración"
      subtitle="Personaliza la institución, los parámetros académicos y la seguridad de la plataforma."
      eyebrow="Administración"
    >
      <template #actions>
        <BaseButton variant="outline" icon="help" @click="showToast('Centro de ayuda', 'Documentación simulada de Schola.', 'info')">Ayuda</BaseButton>
        <BaseButton icon="save" :loading="saving" @click="saveSettings('la configuración')">Guardar cambios</BaseButton>
      </template>
    </PageHeader>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <BaseCard class="lg:col-span-3" padding="sm">
        <nav class="flex gap-1 overflow-x-auto scrollbar-none lg:flex-col">
          <button
            v-for="item in tabs"
            :key="item.id"
            type="button"
            class="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[11.5px] font-medium transition"
            :class="tab === item.id ? 'bg-primary-soft font-semibold text-primary' : 'text-on-surface-variant hover:bg-surface-low hover:text-on-surface'"
            @click="tab = item.id"
          >
            <AppIcon :name="item.icon" :size="17" />
            {{ item.label }}
          </button>
        </nav>

        <div class="mt-3 hidden rounded-xl bg-gradient-to-br from-primary to-primary-container p-3.5 text-white lg:block">
          <AppIcon name="workspace_premium" :size="20" />
          <p class="mt-2 text-[11px] font-semibold">Plan Institucional</p>
          <p class="mt-1 text-[9.5px] leading-4 text-white/65">842 estudiantes · 48 docentes · 24 cursos</p>
          <div class="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/15"><div class="h-full w-3/4 rounded-full bg-[#6ffbbe]" /></div>
          <p class="mt-1 text-[8.5px] text-white/55">75% de la capacidad</p>
        </div>
      </BaseCard>

      <div class="space-y-5 lg:col-span-9">
        <!-- Institución -->
        <BaseCard v-if="tab === 'institucion'" padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[16px] font-semibold text-on-surface">Información de la institución</p>
              <p class="mt-1 text-xs text-on-surface-variant">Datos generales que aparecen en boletines, facturas y comunicaciones.</p>
            </div>
            <BaseBadge tone="success" dot>Activa</BaseBadge>
          </div>

          <div class="mt-5 flex flex-col gap-4 rounded-2xl border border-outline-variant/50 bg-surface-low/40 p-4 sm:flex-row sm:items-center">
            <div class="gradient-primary flex h-16 w-16 items-center justify-center rounded-2xl text-white">
              <AppIcon name="school" :size="32" filled />
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[12.5px] font-semibold text-on-surface">Escudo institucional</p>
              <p class="mt-0.5 text-[10.5px] text-on-surface-variant">PNG o SVG · mínimo 512 × 512 px</p>
            </div>
            <div class="flex gap-2">
              <BaseButton variant="outline" size="sm" icon="upload" @click="showToast('Cambiar escudo', 'La carga de archivos es simulada.', 'info')">Cambiar</BaseButton>
              <BaseButton variant="ghost" size="sm" icon="delete" square aria-label="Eliminar escudo" @click="dangerAction('Eliminar escudo')" />
            </div>
          </div>

          <form class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="saveSettings('la institución')">
            <div class="sm:col-span-2">
              <label class="label">Nombre de la institución</label>
              <input v-model="settings.institution.name" class="input" />
            </div>
            <div>
              <label class="label">Sigla</label>
              <input v-model="settings.institution.shortName" class="input" />
            </div>
            <div>
              <label class="label">NIT</label>
              <input v-model="settings.institution.nit" class="input" />
            </div>
            <div class="sm:col-span-2">
              <label class="label">Dirección</label>
              <input v-model="settings.institution.address" class="input" />
            </div>
            <div>
              <label class="label">Ciudad</label>
              <input v-model="settings.institution.city" class="input" />
            </div>
            <div>
              <label class="label">Teléfono</label>
              <input v-model="settings.institution.phone" class="input" />
            </div>
            <div>
              <label class="label">Correo institucional</label>
              <input v-model="settings.institution.email" type="email" class="input" />
            </div>
            <div>
              <label class="label">Sitio web</label>
              <input v-model="settings.institution.website" class="input" />
            </div>
            <div class="sm:col-span-2">
              <label class="label">Lema institucional</label>
              <textarea v-model="settings.institution.motto" class="textarea" rows="2" />
            </div>
          </form>

          <div class="mt-5 flex justify-end gap-2 border-t border-outline-variant/40 pt-4">
            <BaseButton variant="ghost">Descartar</BaseButton>
            <BaseButton icon="save" :loading="saving" @click="saveSettings('la institución')">Guardar información</BaseButton>
          </div>
        </BaseCard>

        <!-- Académico -->
        <BaseCard v-else-if="tab === 'academico'" padding="lg">
          <div>
            <p class="text-[16px] font-semibold text-on-surface">Parámetros académicos</p>
            <p class="mt-1 text-xs text-on-surface-variant">Escala de valoración, periodos y reglas generales del año escolar.</p>
          </div>

          <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="label">Año escolar</label>
              <input v-model.number="settings.academic.year" type="number" class="input" />
            </div>
            <div>
              <label class="label">Periodos académicos</label>
              <input v-model.number="settings.academic.periods" type="number" min="2" max="6" class="input" />
            </div>
            <div>
              <label class="label">Nota mínima (escala)</label>
              <input v-model.number="settings.academic.scaleMin" type="number" step="0.1" class="input" />
            </div>
            <div>
              <label class="label">Nota máxima (escala)</label>
              <input v-model.number="settings.academic.scaleMax" type="number" step="0.1" class="input" />
            </div>
            <div>
              <label class="label">Nota de aprobación</label>
              <input v-model.number="settings.academic.passingGrade" type="number" step="0.1" class="input" />
            </div>
            <div>
              <label class="label">Máximo de estudiantes por curso</label>
              <input v-model.number="settings.academic.maxStudents" type="number" class="input" />
            </div>
            <div class="sm:col-span-2">
              <label class="label">Jornada y horario</label>
              <input v-model="settings.academic.schedule" class="input" />
            </div>
            <div class="sm:col-span-2">
              <label class="label">Meta de asistencia institucional (%)</label>
              <input v-model.number="settings.academic.attendanceGoal" type="number" min="0" max="100" class="input" />
            </div>
          </div>

          <div class="mt-5 rounded-2xl border border-outline-variant/50 p-4">
            <div class="flex items-center gap-2">
              <AppIcon name="info" :size="16" class="text-primary" />
              <p class="text-[11.5px] font-semibold text-on-surface">Escala de valoración colombiana</p>
            </div>
            <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div class="rounded-xl bg-error-soft/50 p-2.5 text-center"><p class="text-[9px] text-on-surface-variant">Bajo</p><p class="text-[11px] font-bold text-error">1.0 – 2.9</p></div>
              <div class="rounded-xl bg-warning-soft/50 p-2.5 text-center"><p class="text-[9px] text-on-surface-variant">Básico</p><p class="text-[11px] font-bold text-warning">3.0 – 3.9</p></div>
              <div class="rounded-xl bg-primary-soft/50 p-2.5 text-center"><p class="text-[9px] text-on-surface-variant">Alto</p><p class="text-[11px] font-bold text-primary">4.0 – 4.5</p></div>
              <div class="rounded-xl bg-success-soft/60 p-2.5 text-center"><p class="text-[9px] text-on-surface-variant">Superior</p><p class="text-[11px] font-bold text-success">4.6 – 5.0</p></div>
            </div>
          </div>

          <div class="mt-5 space-y-2.5">
            <div v-for="flag in roleFlags" :key="flag.key" class="flex items-center gap-3 rounded-xl border border-outline-variant/50 p-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-low text-on-surface-variant"><AppIcon :name="flag.icon" :size="17" /></span>
              <div class="min-w-0 flex-1">
                <p class="text-[11.5px] font-semibold text-on-surface">{{ flag.title }}</p>
                <p class="mt-0.5 text-[10px] leading-4 text-on-surface-variant">{{ flag.detail }}</p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="settings.flags[flag.key]"
                class="relative h-6 w-11 shrink-0 rounded-full transition"
                :class="settings.flags[flag.key] ? 'bg-primary' : 'bg-surface-container'"
                @click="settings.flags[flag.key] = !settings.flags[flag.key]"
              >
                <span class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all" :class="settings.flags[flag.key] ? 'left-[22px]' : 'left-0.5'" />
              </button>
            </div>
          </div>

          <div class="mt-5 flex justify-end gap-2 border-t border-outline-variant/40 pt-4">
            <BaseButton variant="ghost">Restablecer</BaseButton>
            <BaseButton icon="save" :loading="saving" @click="saveSettings('los parámetros académicos')">Guardar parámetros</BaseButton>
          </div>
        </BaseCard>

        <!-- Usuarios -->
        <BaseCard v-else-if="tab === 'usuarios'" padding="none">
          <div class="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p class="text-[16px] font-semibold text-on-surface">Usuarios y roles</p>
              <p class="mt-1 text-xs text-on-surface-variant">Administra el acceso del personal y las familias a la plataforma.</p>
            </div>
            <BaseButton icon="person_add" size="sm" @click="inviteOpen = true">Invitar usuario</BaseButton>
          </div>

          <div class="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-3 sm:px-6">
            <div v-for="role in [
              { label: 'Administradores', value: 4, icon: 'admin_panel_settings', tone: 'bg-primary-soft text-primary' },
              { label: 'Docentes', value: 48, icon: 'co_present', tone: 'bg-success-soft text-success' },
              { label: 'Acudientes', value: 612, icon: 'family_restroom', tone: 'bg-secondary-soft text-secondary' },
            ]" :key="role.label" class="flex items-center gap-3 rounded-xl border border-outline-variant/50 p-3">
              <span class="flex h-10 w-10 items-center justify-center rounded-xl" :class="role.tone"><AppIcon :name="role.icon" :size="19" /></span>
              <div><p class="text-[15px] font-bold text-on-surface">{{ role.value }}</p><p class="text-[9.5px] text-on-surface-variant">{{ role.label }}</p></div>
            </div>
          </div>

          <div class="overflow-x-auto border-t border-outline-variant/40">
            <table class="data-table">
              <thead>
                <tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Último acceso</th><th class="text-right">Acciones</th></tr>
              </thead>
              <tbody>
                <tr v-for="user in users" :key="user.email">
                  <td>
                    <div class="flex items-center gap-2.5">
                      <Avatar :name="user.name" :size="34" />
                      <div class="min-w-0"><p class="truncate text-[11.5px] font-semibold text-on-surface">{{ user.name }}</p><p class="truncate text-[9.5px] text-on-surface-variant">{{ user.email }}</p></div>
                    </div>
                  </td>
                  <td><BaseBadge :tone="user.role === 'Rectora' ? 'primary' : user.role === 'Docente' ? 'success' : user.role === 'Acudiente' ? 'secondary' : 'warning'">{{ user.role }}</BaseBadge></td>
                  <td><BaseBadge :tone="user.status === 'Activo' ? 'success' : 'warning'" dot>{{ user.status }}</BaseBadge></td>
                  <td class="text-[11px] text-on-surface-variant">{{ user.lastAccess === '—' ? '—' : formatDateNumeric(user.lastAccess) }}</td>
                  <td>
                    <div class="flex items-center justify-end gap-1">
                      <BaseButton variant="ghost" size="sm" icon="edit" square aria-label="Editar usuario" @click="showToast('Editar usuario', `Formulario simulado para ${user.name}.`, 'info')" />
                      <BaseButton variant="ghost" size="sm" icon="more_vert" square aria-label="Más opciones" @click="dangerAction('Opciones de usuario')" />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </BaseCard>

        <!-- Notificaciones -->
        <BaseCard v-else-if="tab === 'notificaciones'" padding="lg">
          <div>
            <p class="text-[16px] font-semibold text-on-surface">Preferencias de notificación</p>
            <p class="mt-1 text-xs text-on-surface-variant">Define qué avisos recibe la comunidad y por qué canales.</p>
          </div>
          <div class="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div v-for="option in notificationOptions" :key="option.key" class="flex items-start gap-3 rounded-xl border border-outline-variant/50 p-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-low text-on-surface-variant"><AppIcon :name="option.icon" :size="17" /></span>
              <div class="min-w-0 flex-1">
                <p class="text-[11.5px] font-semibold text-on-surface">{{ option.title }}</p>
                <p class="mt-0.5 text-[9.5px] leading-4 text-on-surface-variant">{{ option.detail }}</p>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="settings.notifications[option.key]"
                class="relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition"
                :class="settings.notifications[option.key] ? 'bg-primary' : 'bg-surface-container'"
                @click="settings.notifications[option.key] = !settings.notifications[option.key]"
              >
                <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all" :class="settings.notifications[option.key] ? 'left-[18px]' : 'left-0.5'" />
              </button>
            </div>
          </div>
          <div class="mt-5 flex justify-end gap-2 border-t border-outline-variant/40 pt-4">
            <BaseButton variant="ghost">Restablecer</BaseButton>
            <BaseButton icon="save" :loading="saving" @click="saveSettings('las notificaciones')">Guardar preferencias</BaseButton>
          </div>
        </BaseCard>

        <!-- Seguridad -->
        <template v-else>
          <BaseCard padding="lg">
            <div>
              <p class="text-[16px] font-semibold text-on-surface">Seguridad de la cuenta</p>
              <p class="mt-1 text-xs text-on-surface-variant">Protege el acceso de los usuarios y revisa la actividad de la plataforma.</p>
            </div>
            <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label class="label">Tiempo de sesión</label>
                <select v-model="settings.security.sessionTimeout" class="select">
                  <option>15 minutos</option><option>30 minutos</option><option>1 hora</option><option>4 horas</option>
                </select>
              </div>
              <div>
                <label class="label">Política de contraseñas</label>
                <select v-model="settings.security.passwordPolicy" class="select">
                  <option>Básica</option><option>Media</option><option>Fuerte</option>
                </select>
              </div>
            </div>

            <div class="mt-4 space-y-2.5">
              <div v-for="flag in [
                { key: 'twoFactor', title: 'Autenticación de dos factores', detail: 'Solicitar un código adicional al iniciar sesión.', icon: 'security' },
                { key: 'auditLog', title: 'Registro de auditoría', detail: 'Guardar un historial de acciones de los usuarios.', icon: 'history' },
                { key: 'loginAlerts', title: 'Alertas de inicio de sesión', detail: 'Notificar accesos desde dispositivos nuevos.', icon: 'devices' },
              ]" :key="flag.key" class="flex items-center gap-3 rounded-xl border border-outline-variant/50 p-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-low text-on-surface-variant"><AppIcon :name="flag.icon" :size="17" /></span>
                <div class="min-w-0 flex-1"><p class="text-[11.5px] font-semibold text-on-surface">{{ flag.title }}</p><p class="mt-0.5 text-[9.5px] leading-4 text-on-surface-variant">{{ flag.detail }}</p></div>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="settings.security[flag.key as 'twoFactor' | 'auditLog' | 'loginAlerts']"
                  class="relative h-6 w-11 shrink-0 rounded-full transition"
                  :class="settings.security[flag.key as 'twoFactor' | 'auditLog' | 'loginAlerts'] ? 'bg-primary' : 'bg-surface-container'"
                  @click="settings.security[flag.key as 'twoFactor' | 'auditLog' | 'loginAlerts'] = !settings.security[flag.key as 'twoFactor' | 'auditLog' | 'loginAlerts']"
                >
                  <span class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all" :class="settings.security[flag.key as 'twoFactor' | 'auditLog' | 'loginAlerts'] ? 'left-[22px]' : 'left-0.5'" />
                </button>
              </div>
            </div>

            <div class="mt-5 flex flex-wrap justify-end gap-2 border-t border-outline-variant/40 pt-4">
              <BaseButton variant="outline" icon="lock_reset" @click="showToast('Cambio de contraseña', 'Se enviaría un enlace seguro al correo institucional.', 'info')">Cambiar contraseña</BaseButton>
              <BaseButton icon="save" :loading="saving" @click="saveSettings('la seguridad')">Guardar seguridad</BaseButton>
            </div>
          </BaseCard>

          <BaseCard padding="lg" class="border-error/30">
            <div class="flex items-start gap-3">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-error-soft text-error"><AppIcon name="warning" :size="20" /></span>
              <div class="min-w-0 flex-1">
                <p class="text-[14px] font-semibold text-on-surface">Zona de riesgo</p>
                <p class="mt-1 text-[10.5px] leading-4 text-on-surface-variant">Estas acciones afectan la configuración institucional. En esta maqueta solo muestran un aviso.</p>
                <div class="mt-3 flex flex-wrap gap-2">
                  <BaseButton variant="outline" size="sm" icon="restart_alt" @click="dangerAction('Restablecer configuración')">Restablecer configuración</BaseButton>
                  <BaseButton variant="danger" size="sm" icon="delete_forever" @click="dangerAction('Archivar año escolar')">Archivar año escolar</BaseButton>
                </div>
              </div>
            </div>
          </BaseCard>
        </template>
      </div>
    </div>

    <BaseModal v-model="inviteOpen" title="Invitar usuario" description="Envía una invitación simulada para acceder a Schola." size="md">
      <div class="space-y-4">
        <div>
          <label class="label">Nombre completo</label>
          <input v-model="inviteForm.name" class="input" placeholder="Ej. Laura Cifuentes" />
        </div>
        <div>
          <label class="label">Correo electrónico</label>
          <input v-model="inviteForm.email" type="email" class="input" placeholder="nombre@colegio.edu.co" />
        </div>
        <div>
          <label class="label">Rol</label>
          <select v-model="inviteForm.role" class="select">
            <option>Docente</option>
            <option>Coordinador</option>
            <option>Administrador</option>
            <option>Acudiente</option>
          </select>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="inviteOpen = false">Cancelar</BaseButton>
        <BaseButton icon="send" @click="sendInvite">Enviar invitación</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
