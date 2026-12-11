<script setup lang="ts">
import { computed } from 'vue'
import { useDemoStore } from '@/stores/demo'
import {
  attendanceHistory,
  calendarEvents,
  conversations,
  currentStudent,
  DEMO_DATE,
  institution,
  invoices,
  portalSchedule,
  subjectGrades,
  tasks,
} from '@/mocks/data'
import { firstName, formatCOP, formatDateLong, formatDateNumeric, formatDateShort, gradeTone } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { currentUser, showToast } = useDemoStore()

const student = currentStudent

const average = computed(
  () => subjectGrades.reduce((sum, subject) => sum + subject.average, 0) / subjectGrades.length,
)
const bestSubject = computed(() => [...subjectGrades].sort((a, b) => b.average - a.average)[0])
const improvement = computed(
  () => [...subjectGrades].sort((a, b) => b.p3 - b.p1 - (a.p3 - a.p1))[0],
)
const topSubjects = computed(() => [...subjectGrades].sort((a, b) => b.average - a.average).slice(0, 4))

const pendingTasks = computed(() =>
  tasks.filter((task) => task.status === 'Pendiente' || task.status === 'En progreso').slice(0, 3),
)
const upcomingEvents = computed(() =>
  calendarEvents.filter((event) => event.date >= '2026-03-18').slice(0, 3),
)
const nextInvoice = computed(
  () => invoices.find((invoice) => invoice.student.includes('Camila') && invoice.status !== 'Pagada') ?? null,
)
const unreadMessages = computed(() => conversations.filter((conversation) => conversation.unread > 0))

const attendanceSummary = computed(() => {
  const summary = { present: 0, absent: 0, late: 0, excused: 0 }
  attendanceHistory.forEach((record) => {
    summary[record.status]++
  })
  return summary
})
const attendanceRate = computed(() =>
  Math.round(
    ((attendanceSummary.value.present + attendanceSummary.value.late + attendanceSummary.value.excused) /
      attendanceHistory.length) *
      100,
  ),
)

const quickLinks = [
  { label: 'Notas', icon: 'grade', to: '/portal/calificaciones', tone: 'bg-primary-soft text-primary' },
  { label: 'Tareas', icon: 'assignment', to: '/portal/tareas', tone: 'bg-warning-soft text-warning' },
  { label: 'Boletín', icon: 'description', to: '/portal/boletines', tone: 'bg-success-soft text-success' },
  { label: 'Pagos', icon: 'payments', to: '/portal/finanzas', tone: 'bg-secondary-soft text-secondary' },
]

type Tone = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'secondary'

const taskTone = (status: string): Tone =>
  status === 'En progreso' ? 'info' : status === 'Entregada' ? 'primary' : status === 'Calificada' ? 'success' : 'warning'

function monthShort(date: string) {
  return formatDateShort(date).split(' ').pop()?.replace('.', '') ?? ''
}

function downloadReport() {
  showToast('Boletín simulado', 'El boletín del Periodo 1 se descargaría en PDF en la versión final.', 'info')
}

function confirmEvent(title: string) {
  showToast('Asistencia confirmada', `Registramos tu asistencia a ${title}.`, 'success')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="`Hola, ${firstName(currentUser.name)}`"
      :subtitle="`Este es el resumen de ${student.firstName} en ${institution.name}. Acompaña su proceso académico y mantente al día con el colegio.`"
      :eyebrow="formatDateLong(DEMO_DATE)"
    >
      <template #actions>
        <BaseButton variant="outline" icon="mail" to="/portal/mensajes">Escribir al colegio</BaseButton>
        <BaseButton icon="description" to="/portal/boletines">Ver boletín</BaseButton>
      </template>
    </PageHeader>

    <div class="mb-5 flex flex-col gap-3 rounded-2xl border border-success/20 bg-gradient-to-r from-success-soft/70 via-surface to-primary-soft/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div class="flex items-start gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-success shadow-sm">
          <AppIcon name="campaign" :size="20" />
        </div>
        <div>
          <p class="text-[12px] font-semibold text-on-surface">Boletín del Periodo 1 disponible</p>
          <p class="mt-0.5 text-[11.5px] leading-5 text-on-surface-variant">Entrega presencial el 20 de marzo a las 7:00 a. m. Revisa el documento y confirma tu asistencia.</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <BaseButton variant="outline" size="sm" icon="download" @click="downloadReport">Descargar</BaseButton>
        <BaseButton variant="soft" size="sm" icon="event_available" @click="confirmEvent('la entrega de boletines')">Confirmar</BaseButton>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="gradient-primary relative overflow-hidden text-white xl:col-span-8" padding="lg">
        <div class="hero-pattern absolute inset-0 opacity-50" />
        <div class="relative">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex items-center gap-3">
              <Avatar :name="`${student.firstName} ${student.lastName}`" :size="56" ring />
              <div>
                <p class="text-[10px] uppercase tracking-[0.12em] text-white/60">Estudiante · Periodo 1 · 2026</p>
                <p class="mt-1 text-[18px] font-semibold leading-tight">{{ student.firstName }} {{ student.lastName }}</p>
                <p class="mt-1 text-[11px] text-white/70">{{ student.grade }}{{ student.section }} · Jornada mañana · {{ student.id }}</p>
              </div>
            </div>
            <div class="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
              <div>
                <p class="text-[9px] uppercase tracking-[0.1em] text-white/60">Promedio general</p>
                <p class="mt-1 text-[32px] font-bold leading-none">{{ average.toFixed(1) }}</p>
                <p class="text-[9px] text-white/60">de 5.0</p>
              </div>
              <span class="rounded-full bg-[#6ffbbe]/20 px-2 py-1 text-[9px] font-semibold text-[#6ffbbe]">Superior</span>
            </div>
          </div>

          <div class="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-4 sm:grid-cols-4">
            <div>
              <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Asistencia</p>
              <p class="mt-1 text-[15px] font-semibold">{{ attendanceRate }}%</p>
            </div>
            <div>
              <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Puesto en el curso</p>
              <p class="mt-1 text-[15px] font-semibold">4° de 32</p>
            </div>
            <div>
              <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Asignaturas</p>
              <p class="mt-1 text-[15px] font-semibold">8 aprobadas</p>
            </div>
            <div>
              <p class="text-[9px] uppercase tracking-[0.08em] text-white/55">Mejor área</p>
              <p class="mt-1 truncate text-[15px] font-semibold">{{ bestSubject.subject }}</p>
            </div>
          </div>
        </div>
      </BaseCard>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Próximo pago</p>
              <p class="mt-1 text-xs text-on-surface-variant">Pensión de abril 2026</p>
            </div>
            <BaseBadge tone="success" dot>Al día</BaseBadge>
          </div>
          <p class="mt-4 text-[28px] font-bold leading-none tracking-[-0.03em] text-on-surface">
            {{ nextInvoice ? formatCOP(nextInvoice.amount) : formatCOP(1250000) }}
          </p>
          <p class="mt-1 text-[10.5px] text-on-surface-variant">
            Vence el {{ nextInvoice ? formatDateNumeric(nextInvoice.dueDate) : '05 de abril de 2026' }}
          </p>
          <div class="mt-4 flex items-center gap-2">
            <BaseButton to="/portal/finanzas" icon="payments" size="sm" class="flex-1">Pagar en línea</BaseButton>
            <BaseButton variant="outline" icon="receipt_long" size="sm" to="/portal/finanzas">Extracto</BaseButton>
          </div>
          <div class="mt-3 flex items-center justify-between rounded-xl bg-success-soft/50 px-3 py-2">
            <span class="text-[10px] text-on-surface-variant">Descuento por pronto pago</span>
            <span class="text-[10.5px] font-semibold text-success">5% antes del 5</span>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Mensajes</p>
              <p class="mt-1 text-xs text-on-surface-variant">{{ unreadMessages.length }} sin leer</p>
            </div>
            <BaseButton variant="ghost" size="sm" icon="mail" square aria-label="Ver mensajes" to="/portal/mensajes" />
          </div>
          <div class="mt-3 space-y-1">
            <RouterLink
              v-for="conversation in conversations.slice(0, 3)"
              :key="conversation.id"
              to="/portal/mensajes"
              class="flex items-center gap-2.5 rounded-xl p-2 transition hover:bg-surface-low/60"
            >
              <Avatar :name="conversation.name" :size="32" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-[11px] font-semibold text-on-surface">{{ conversation.name }}</p>
                <p class="truncate text-[9.5px] text-on-surface-variant">{{ conversation.preview }}</p>
              </div>
              <span v-if="conversation.unread" class="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[8px] font-bold text-white">{{ conversation.unread }}</span>
              <span v-else class="text-[8.5px] text-outline">{{ conversation.time }}</span>
            </RouterLink>
          </div>
        </BaseCard>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
      <RouterLink v-for="link in quickLinks" :key="link.label" :to="link.to" class="group">
        <BaseCard padding="sm" hover class="h-full">
          <span class="flex h-10 w-10 items-center justify-center rounded-xl" :class="link.tone">
            <AppIcon :name="link.icon" :size="19" />
          </span>
          <p class="mt-3 text-[11.5px] font-semibold text-on-surface group-hover:text-primary">{{ link.label }}</p>
          <p class="mt-0.5 flex items-center gap-1 text-[9px] text-on-surface-variant">Ir ahora <AppIcon name="arrow_forward" :size="11" /></p>
        </BaseCard>
      </RouterLink>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-7" padding="none">
        <div class="flex items-start justify-between gap-3 p-5 sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Tareas pendientes</p>
            <p class="mt-1 text-xs text-on-surface-variant">Actividades por entregar esta semana.</p>
          </div>
          <BaseButton variant="ghost" size="sm" to="/portal/tareas" trailing-icon="arrow_forward">Ver todas</BaseButton>
        </div>
        <div class="divide-y divide-outline-variant/40">
          <RouterLink
            v-for="task in pendingTasks"
            :key="task.id"
            to="/portal/tareas"
            class="flex items-center gap-3 px-5 py-3 transition hover:bg-surface-low/50 sm:px-6"
          >
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :style="{ background: task.softColor, color: task.color }">
              <AppIcon :name="task.icon" :size="17" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-[11.5px] font-semibold text-on-surface">{{ task.title }}</p>
              <p class="mt-0.5 text-[9.5px] text-on-surface-variant">{{ task.subject }} · vence {{ formatDateNumeric(task.dueDate) }}</p>
            </div>
            <BaseBadge :tone="taskTone(task.status)" dot>{{ task.status }}</BaseBadge>
          </RouterLink>
        </div>
        <div class="flex items-center gap-2 border-t border-outline-variant/40 bg-surface-low/40 px-5 py-3 sm:px-6">
          <AppIcon name="info" :size="14" class="text-outline" />
          <p class="text-[10px] text-on-surface-variant">{{ pendingTasks.length }} tareas próximas a vencer. Recuerda revisar las instrucciones.</p>
        </div>
      </BaseCard>

      <BaseCard class="xl:col-span-5" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Horario de hoy</p>
            <p class="mt-1 text-xs capitalize text-on-surface-variant">{{ formatDateLong(DEMO_DATE) }}</p>
          </div>
          <BaseButton variant="ghost" size="sm" icon="calendar_month" square aria-label="Ver calendario" to="/portal/calendario" />
        </div>
        <div class="relative mt-4 space-y-1">
          <div class="absolute bottom-4 left-[30px] top-4 w-px bg-outline-variant/50" />
          <div v-for="item in portalSchedule" :key="`${item.time}-${item.subject}`" class="relative flex items-center gap-2.5 rounded-xl p-2 transition hover:bg-surface-low/60">
            <span class="w-9 shrink-0 text-[10px] font-bold text-on-surface">{{ item.time }}</span>
            <span class="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-white" :style="{ background: item.softColor, color: item.color }">
              <AppIcon :name="item.icon" :size="16" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-[11px] font-semibold text-on-surface">{{ item.subject }}</p>
              <p class="text-[9px] text-on-surface-variant">{{ item.teacher }} · {{ item.room }}</p>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-7" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Notas destacadas</p>
            <p class="mt-1 text-xs text-on-surface-variant">Mejores asignaturas del Periodo 1.</p>
          </div>
          <BaseButton variant="ghost" size="sm" to="/portal/calificaciones" trailing-icon="arrow_forward">Ver notas</BaseButton>
        </div>
        <div class="mt-4 space-y-2.5">
          <div v-for="subject in topSubjects" :key="subject.id" class="flex items-center gap-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :style="{ background: subject.softColor, color: subject.color }">
              <AppIcon :name="subject.icon" :size="17" />
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <p class="truncate text-[11.5px] font-semibold text-on-surface">{{ subject.subject }}</p>
                <span class="text-[11.5px] font-bold" :class="gradeTone(subject.average) === 'success' ? 'text-success' : 'text-primary'">{{ subject.average.toFixed(1) }}</span>
              </div>
              <div class="mt-1.5 flex items-center gap-2">
                <ProgressBar :value="(subject.average / 5) * 100" :tone="subject.average >= 4.5 ? 'success' : 'primary'" height="h-1.5" />
                <span class="text-[9px] text-outline">/ 5.0</span>
              </div>
            </div>
          </div>
        </div>
        <div class="mt-4 flex items-start gap-2 rounded-xl bg-success-soft/50 p-3">
          <AppIcon name="trending_up" :size="16" class="mt-0.5 text-success" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">
            <span class="font-semibold text-on-surface">Buen avance:</span> Camila mejoró {{ (improvement.p3 - improvement.p1).toFixed(1) }} puntos en {{ improvement.subject }} durante el periodo.
          </p>
        </div>
      </BaseCard>

      <BaseCard class="xl:col-span-5" padding="none">
        <div class="flex items-start justify-between gap-3 p-5 sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Próximos eventos</p>
            <p class="mt-1 text-xs text-on-surface-variant">Agenda para familias</p>
          </div>
          <BaseButton variant="ghost" size="sm" icon="calendar_month" square aria-label="Ver calendario" to="/portal/calendario" />
        </div>
        <div class="space-y-1 px-3 pb-3">
          <RouterLink
            v-for="event in upcomingEvents"
            :key="event.id"
            to="/portal/calendario"
            class="group flex gap-2.5 rounded-xl p-2 transition hover:bg-surface-low/70"
          >
            <div class="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl border border-outline-variant/50 bg-white">
              <span class="text-[12px] font-bold leading-none text-on-surface">{{ event.date.slice(8, 10) }}</span>
              <span class="mt-0.5 text-[7px] font-semibold uppercase text-on-surface-variant">{{ monthShort(event.date) }}</span>
            </div>
            <div class="min-w-0 flex-1 py-0.5">
              <p class="truncate text-[11px] font-semibold text-on-surface group-hover:text-primary">{{ event.title }}</p>
              <p class="mt-0.5 text-[9px] text-on-surface-variant">{{ event.time }} · {{ event.location }}</p>
            </div>
            <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" :class="event.type === 'family' ? 'bg-secondary' : event.type === 'sports' ? 'bg-[#a21caf]' : 'bg-primary'" />
          </RouterLink>
        </div>
        <div class="border-t border-outline-variant/40 px-5 py-3 sm:px-6">
          <p class="text-[10px] text-on-surface-variant">Camila participa en el Día del Deporte hoy a las 8:00 a. m.</p>
        </div>
      </BaseCard>
    </div>
  </div>
</template>
