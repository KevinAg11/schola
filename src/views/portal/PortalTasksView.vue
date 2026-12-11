<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { TaskItem } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { currentStudent, DEMO_DATE, institution, tasks as seedTasks } from '@/mocks/data'
import { formatDateLong, formatDateNumeric, gradeTone } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const student = currentStudent
const today = '2026-03-18'

type PortalTaskStatus = 'Pendiente' | 'Entregada' | 'Calificada'
type Tone = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'secondary'

interface PortalTask extends Omit<TaskItem, 'status'> {
  status: PortalTaskStatus
  submittedAt?: string
  feedback?: string
}

const initialFeedback: Record<string, string> = {
  'TK-04': 'Muy buena presentación oral. Mejora la pronunciación de términos técnicos y practica el cierre.',
  'TK-06': 'Excelente manejo de la factorización. Revisa los signos en los ejercicios 12 y 18.',
}

function initialStatus(status: TaskItem['status']): PortalTaskStatus {
  if (status === 'Entregada') return 'Entregada'
  if (status === 'Calificada') return 'Calificada'
  return 'Pendiente'
}

const tasks = ref<PortalTask[]>(
  seedTasks.map((task) => ({
    ...task,
    status: initialStatus(task.status),
    submittedAt:
      task.status === 'Entregada' || task.status === 'Calificada' ? '2026-03-17' : undefined,
    feedback: initialFeedback[task.id],
  })),
)

const filters = ['Pendientes', 'Entregadas', 'Calificadas', 'Todas'] as const
type Filter = (typeof filters)[number]
const filter = ref<Filter>('Todas')
const search = ref('')

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  return [...tasks.value]
    .filter((task) => {
      if (filter.value === 'Todas') return true
      if (filter.value === 'Pendientes') return task.status === 'Pendiente'
      if (filter.value === 'Entregadas') return task.status === 'Entregada'
      return task.status === 'Calificada'
    })
    .filter((task) => !query || `${task.title} ${task.subject} ${task.teacher}`.toLowerCase().includes(query))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
})

const pending = computed(() => tasks.value.filter((task) => task.status === 'Pendiente'))
const submitted = computed(() => tasks.value.filter((task) => task.status === 'Entregada'))
const graded = computed(() => tasks.value.filter((task) => task.status === 'Calificada'))
const averageGrade = computed(() => {
  const grades = graded.value.map((task) => task.grade ?? 0).filter((value) => value > 0)
  if (!grades.length) return 0
  return grades.reduce((sum, value) => sum + value, 0) / grades.length
})
const nextDue = computed(() => [...pending.value].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0])

const statusTone: Record<PortalTaskStatus, Tone> = {
  Pendiente: 'warning',
  Entregada: 'primary',
  Calificada: 'success',
}

function countOf(option: Filter) {
  if (option === 'Pendientes') return pending.value.length
  if (option === 'Entregadas') return submitted.value.length
  if (option === 'Calificadas') return graded.value.length
  return tasks.value.length
}

function daysUntil(date: string) {
  const diff = new Date(`${date}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()
  return Math.round(diff / 86400000)
}

function dueLabel(task: PortalTask) {
  if (task.status !== 'Pendiente') return `Entrega ${formatDateNumeric(task.dueDate)}`
  const days = daysUntil(task.dueDate)
  if (days < 0) return `Vencida hace ${Math.abs(days)} día${Math.abs(days) === 1 ? '' : 's'}`
  if (days === 0) return 'Vence hoy'
  if (days === 1) return 'Vence mañana'
  return `Vence en ${days} días`
}

/* ---------------- Entregar tarea ---------------- */
const submitOpen = ref(false)
const detailOpen = ref(false)
const selected = ref<PortalTask | null>(null)
const submitting = ref(false)
const form = reactive({
  comment: '',
  fileName: '',
  accepted: false,
})

function openSubmit(task: PortalTask) {
  selected.value = task
  form.comment = ''
  form.fileName = ''
  form.accepted = false
  submitOpen.value = true
}

function attachFile() {
  form.fileName = `taller-${(selected.value?.id ?? 'schola').toLowerCase()}.pdf`
  showToast('Archivo adjunto', 'Se adjuntó un archivo de ejemplo. La carga real llegará en la versión final.', 'info')
}

function confirmSubmit() {
  if (!selected.value) return
  if (!form.accepted) {
    showToast('Falta confirmar', 'Marca la declaración de autoría antes de enviar la tarea.', 'warning')
    return
  }
  submitting.value = true
  window.setTimeout(() => {
    if (selected.value) {
      selected.value.status = 'Entregada'
      selected.value.progress = 100
      selected.value.submittedAt = today
    }
    submitting.value = false
    submitOpen.value = false
    showToast('Tarea entregada', 'Camila envió la actividad. El docente recibirá una notificación.', 'success')
  }, 600)
}

function openDetail(task: PortalTask) {
  selected.value = task
  detailOpen.value = true
}

function downloadAttachment(task: PortalTask) {
  showToast('Descarga simulada', `El archivo de ${task.title} se descargaría en la versión final.`, 'info')
}

const recommendations = [
  { icon: 'schedule', title: 'Organiza tu semana', detail: 'Dedica 45 minutos diarios a las tareas pendientes.', tone: 'bg-primary-soft text-primary' },
  { icon: 'menu_book', title: 'Refuerza Matemáticas', detail: 'Repasa factorización antes de la próxima evaluación.', tone: 'bg-warning-soft text-warning' },
  { icon: 'forum', title: 'Pregunta a tiempo', detail: 'Escribe a tus docentes si una instrucción no es clara.', tone: 'bg-success-soft text-success' },
]
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Tareas de Camila"
      subtitle="Consulta las actividades asignadas, entrega tus trabajos y revisa la retroalimentación de los docentes."
      :eyebrow="formatDateLong(DEMO_DATE)"
      back-to="/portal"
      back-label="Volver al inicio"
    >
      <template #actions>
        <BaseButton variant="outline" icon="calendar_month" to="/portal/calendario">Ver calendario</BaseButton>
        <BaseButton icon="mail" to="/portal/mensajes">Escribir al docente</BaseButton>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Tareas pendientes" :value="String(pending.length)" icon="pending_actions" tone="warning" :trend="nextDue ? formatDateNumeric(nextDue.dueDate) : 'Al día'" trend-label="próxima entrega" trend-direction="neutral" />
      <StatCard label="Entregadas" :value="String(submitted.length)" icon="task_alt" tone="primary" trend="En revisión" trend-label="por el docente" trend-direction="neutral" />
      <StatCard label="Calificadas" :value="String(graded.length)" icon="verified" tone="success" :trend="averageGrade ? averageGrade.toFixed(1) : '—'" trend-label="promedio de tareas" :trend-direction="averageGrade >= 4 ? 'up' : 'down'" />
      <StatCard label="Cumplimiento" :value="`${Math.round(((submitted.length + graded.length) / tasks.length) * 100)}%`" icon="donut_large" tone="secondary" trend="Periodo 1" trend-label="de entregas" trend-direction="neutral" />
    </div>

    <div v-if="nextDue" class="mt-5 flex flex-col gap-3 rounded-2xl border border-warning/20 bg-gradient-to-r from-warning-soft/60 via-surface to-primary-soft/30 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div class="flex items-start gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-warning shadow-sm">
          <AppIcon name="hourglass_top" :size="20" />
        </div>
        <div>
          <p class="text-[12px] font-semibold text-on-surface">Próxima entrega: {{ nextDue.title }}</p>
          <p class="mt-0.5 text-[11.5px] leading-5 text-on-surface-variant">
            {{ nextDue.subject }} · {{ dueLabel(nextDue) }}. Recuerda adjuntar el archivo completo.
          </p>
        </div>
      </div>
      <BaseButton variant="soft" size="sm" icon="upload" @click="openSubmit(nextDue)">Entregar ahora</BaseButton>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <div class="xl:col-span-8">
        <BaseCard padding="sm">
          <div class="relative">
            <AppIcon name="search" :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
            <input v-model="search" type="search" class="input h-10 pl-10" placeholder="Buscar por tarea, asignatura o docente..." />
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-1.5">
            <button
              v-for="option in filters"
              :key="option"
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10.5px] font-semibold transition"
              :class="filter === option ? 'border-primary bg-primary text-white' : 'border-outline-variant/60 bg-white text-on-surface-variant hover:border-primary/30 hover:text-primary'"
              @click="filter = option"
            >
              {{ option }}
              <span class="rounded-full px-1.5 text-[9px]" :class="filter === option ? 'bg-white/20' : 'bg-surface-container'">
                {{ countOf(option) }}
              </span>
            </button>
          </div>
        </BaseCard>

        <div v-if="filtered.length" class="mt-4 space-y-3">
          <BaseCard v-for="task in filtered" :key="task.id" padding="lg" hover>
            <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div class="flex items-start gap-3">
                <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" :style="{ background: task.softColor, color: task.color }">
                  <AppIcon :name="task.icon" :size="21" />
                </span>
                <div class="min-w-0">
                  <p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">{{ task.subject }}</p>
                  <p class="mt-0.5 text-[13.5px] font-semibold text-on-surface">{{ task.title }}</p>
                  <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9.5px] text-on-surface-variant">
                    <span class="inline-flex items-center gap-1"><AppIcon name="person" :size="12" class="text-outline" />{{ task.teacher }}</span>
                    <span class="text-outline-variant">•</span>
                    <span class="inline-flex items-center gap-1"><AppIcon name="event" :size="12" class="text-outline" />{{ formatDateNumeric(task.dueDate) }}</span>
                  </p>
                </div>
              </div>
              <div class="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                <BaseBadge :tone="statusTone[task.status]" dot>{{ task.status }}</BaseBadge>
                <span
                  class="text-[9.5px] font-medium"
                  :class="task.status === 'Pendiente' && daysUntil(task.dueDate) <= 1 ? 'text-error' : 'text-on-surface-variant'"
                >{{ dueLabel(task) }}</span>
              </div>
            </div>

            <p class="mt-3 line-clamp-2 text-[11.5px] leading-5 text-on-surface-variant">{{ task.description }}</p>

            <div class="mt-4 flex flex-col gap-3 border-t border-outline-variant/40 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div class="flex items-center gap-2">
                <BaseBadge v-if="task.grade" tone="success">Nota {{ task.grade.toFixed(1) }}</BaseBadge>
                <BaseBadge v-else-if="task.status === 'Entregada'" tone="primary" icon="schedule">En revisión</BaseBadge>
                <BaseBadge v-else tone="neutral" icon="attachment">{{ task.submissions ?? 0 }} entregas del curso</BaseBadge>
                <span v-if="task.submittedAt" class="text-[9.5px] text-on-surface-variant">Enviada el {{ formatDateNumeric(task.submittedAt) }}</span>
              </div>
              <div class="flex items-center gap-2">
                <BaseButton v-if="task.status === 'Pendiente'" variant="soft" size="sm" icon="upload" @click="openSubmit(task)">Entregar</BaseButton>
                <BaseButton v-else variant="outline" size="sm" icon="visibility" @click="openDetail(task)">Ver detalle</BaseButton>
              </div>
            </div>
          </BaseCard>
        </div>
        <BaseCard v-else class="mt-4">
          <EmptyState icon="assignment" title="No hay tareas en este filtro" description="Prueba con otro estado o limpia la búsqueda para ver todas las actividades.">
            <BaseButton variant="outline" icon="filter_alt_off" @click="filter = 'Todas'; search = ''">Ver todas</BaseButton>
          </EmptyState>
        </BaseCard>
      </div>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Avance de entregas</p>
              <p class="mt-1 text-xs text-on-surface-variant">Periodo 1 · {{ institution.year }}</p>
            </div>
            <BaseBadge tone="primary">{{ Math.round(((submitted.length + graded.length) / tasks.length) * 100) }}%</BaseBadge>
          </div>
          <div class="mt-4 space-y-3">
            <div>
              <div class="mb-1 flex items-center justify-between text-[10px]">
                <span class="text-on-surface-variant">Calificadas</span>
                <span class="font-semibold text-on-surface">{{ graded.length }} de {{ tasks.length }}</span>
              </div>
              <ProgressBar :value="(graded.length / tasks.length) * 100" tone="success" />
            </div>
            <div>
              <div class="mb-1 flex items-center justify-between text-[10px]">
                <span class="text-on-surface-variant">Entregadas en revisión</span>
                <span class="font-semibold text-on-surface">{{ submitted.length }} de {{ tasks.length }}</span>
              </div>
              <ProgressBar :value="(submitted.length / tasks.length) * 100" tone="primary" />
            </div>
            <div>
              <div class="mb-1 flex items-center justify-between text-[10px]">
                <span class="text-on-surface-variant">Pendientes por entregar</span>
                <span class="font-semibold text-on-surface">{{ pending.length }} de {{ tasks.length }}</span>
              </div>
              <ProgressBar :value="(pending.length / tasks.length) * 100" tone="warning" />
            </div>
          </div>
          <div class="mt-4 flex items-center justify-between rounded-xl bg-surface-low/70 px-3 py-2.5">
            <span class="text-[10px] text-on-surface-variant">Promedio de tareas calificadas</span>
            <span class="text-[13px] font-bold" :class="averageGrade >= 4 ? 'text-success' : 'text-warning'">{{ averageGrade ? averageGrade.toFixed(1) : '—' }}</span>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Recomendaciones</p>
              <p class="mt-1 text-xs text-on-surface-variant">Para mejorar tu proceso</p>
            </div>
            <AppIcon name="auto_awesome" :size="18" class="text-primary" />
          </div>
          <div class="mt-3 space-y-2">
            <div v-for="item in recommendations" :key="item.title" class="flex items-start gap-2.5 rounded-xl border border-outline-variant/50 p-3">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" :class="item.tone">
                <AppIcon :name="item.icon" :size="16" />
              </span>
              <div>
                <p class="text-[11px] font-semibold text-on-surface">{{ item.title }}</p>
                <p class="mt-0.5 text-[9.5px] leading-4 text-on-surface-variant">{{ item.detail }}</p>
              </div>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="bg-gradient-to-br from-primary to-primary-container text-white" padding="lg">
          <div class="flex items-start justify-between">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <AppIcon name="support_agent" :size="19" />
            </div>
            <AppIcon name="north_east" :size="17" class="text-white/50" />
          </div>
          <p class="mt-4 text-[10px] uppercase tracking-[0.1em] text-white/60">¿Necesitas ayuda?</p>
          <p class="mt-1 text-[18px] font-bold leading-tight">Habla con tus docentes</p>
          <p class="mt-1 text-[10.5px] leading-4 text-white/65">Si tienes dudas con una tarea, escribe por mensajes y recibe orientación.</p>
          <BaseButton variant="secondary" size="sm" block class="mt-3" icon="forum" to="/portal/mensajes">Abrir mensajes</BaseButton>
        </BaseCard>
      </div>
    </div>

    <!-- Modal entregar -->
    <BaseModal v-model="submitOpen" :title="selected ? `Entregar · ${selected.title}` : 'Entregar tarea'" description="Adjunta tu trabajo y deja un comentario para el docente." size="lg">
      <div v-if="selected" class="space-y-4">
        <div class="flex items-center gap-3 rounded-2xl bg-surface-low/70 p-4">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl" :style="{ background: selected.softColor, color: selected.color }">
            <AppIcon :name="selected.icon" :size="21" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[12.5px] font-semibold text-on-surface">{{ selected.subject }}</p>
            <p class="text-[10px] text-on-surface-variant">{{ selected.teacher }} · vence {{ formatDateNumeric(selected.dueDate) }}</p>
          </div>
          <BaseBadge :tone="statusTone[selected.status]" dot>{{ selected.status }}</BaseBadge>
        </div>

        <div>
          <label class="label">Archivo de la entrega</label>
          <button
            type="button"
            class="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-outline-variant/80 bg-surface-low/40 px-4 py-6 text-center transition hover:border-primary/50 hover:bg-primary-soft/30"
            @click="attachFile"
          >
            <span class="flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary shadow-sm">
              <AppIcon name="cloud_upload" :size="22" />
            </span>
            <span class="text-[11.5px] font-semibold text-on-surface">{{ form.fileName || 'Haz clic para adjuntar un archivo' }}</span>
            <span class="text-[9.5px] text-on-surface-variant">PDF, Word o imagen · máximo 20 MB (simulado)</span>
          </button>
          <div v-if="form.fileName" class="mt-2 flex items-center gap-2 rounded-xl border border-success/20 bg-success-soft/50 px-3 py-2">
            <AppIcon name="description" :size="16" class="text-success" />
            <span class="min-w-0 flex-1 truncate text-[10.5px] font-medium text-on-surface">{{ form.fileName }}</span>
            <button type="button" class="text-outline transition hover:text-error" aria-label="Quitar archivo" @click="form.fileName = ''">
              <AppIcon name="close" :size="15" />
            </button>
          </div>
        </div>

        <div>
          <label class="label">Comentario para el docente</label>
          <textarea v-model="form.comment" class="textarea" rows="3" placeholder="Escribe una nota breve sobre tu entrega..." />
        </div>

        <label class="flex cursor-pointer items-start gap-2.5 rounded-xl border border-outline-variant/60 p-3">
          <input v-model="form.accepted" type="checkbox" class="mt-0.5 h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary/20" />
          <span class="text-[10.5px] leading-4 text-on-surface-variant">
            Declaro que este trabajo es de mi autoría y que cité las fuentes consultadas.
          </span>
        </label>

        <div class="flex items-start gap-2 rounded-xl bg-info-soft/60 p-3">
          <AppIcon name="info" :size="16" class="mt-0.5 text-info" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">La entrega es simulada. En la versión final se cargaría el archivo y se notificaría al docente.</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="submitOpen = false">Cancelar</BaseButton>
        <BaseButton icon="send" :loading="submitting" @click="confirmSubmit">Enviar tarea</BaseButton>
      </template>
    </BaseModal>

    <!-- Modal detalle -->
    <BaseModal v-model="detailOpen" :title="selected ? selected.title : 'Detalle de la tarea'" description="Consulta la información de la actividad y su estado." size="lg">
      <div v-if="selected" class="space-y-4">
        <div class="flex items-center gap-3 rounded-2xl bg-surface-low/70 p-4">
          <span class="flex h-12 w-12 items-center justify-center rounded-xl text-white" :style="{ background: selected.color }">
            <AppIcon :name="selected.icon" :size="23" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[13px] font-semibold text-on-surface">{{ selected.subject }}</p>
            <p class="text-[10px] text-on-surface-variant">{{ selected.teacher }} · {{ formatDateNumeric(selected.dueDate) }}</p>
          </div>
          <BaseBadge :tone="statusTone[selected.status]" dot>{{ selected.status }}</BaseBadge>
        </div>

        <div>
          <p class="text-[11px] font-semibold uppercase tracking-[0.06em] text-outline">Instrucciones</p>
          <p class="mt-1.5 text-[11.5px] leading-5 text-on-surface-variant">{{ selected.description }}</p>
        </div>

        <div v-if="selected.submittedAt" class="rounded-xl border border-outline-variant/50">
          <div class="flex items-center justify-between border-b border-outline-variant/40 px-4 py-2.5">
            <p class="text-[11px] font-semibold text-on-surface">Mi entrega</p>
            <span class="text-[9.5px] text-on-surface-variant">{{ formatDateNumeric(selected.submittedAt) }}</span>
          </div>
          <div class="flex items-center gap-3 p-4">
            <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <AppIcon name="description" :size="18" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-[11px] font-semibold text-on-surface">{{ selected.title }}.pdf</p>
              <p class="text-[9px] text-on-surface-variant">Archivo adjunto simulado</p>
            </div>
            <BaseButton variant="ghost" size="sm" icon="download" square aria-label="Descargar" @click="downloadAttachment(selected)" />
          </div>
        </div>

        <div v-if="selected.grade" class="grid grid-cols-1 gap-3 sm:grid-cols-[130px_1fr]">
          <div class="flex flex-col items-center justify-center rounded-2xl border border-success/20 bg-success-soft/50 p-4 text-center">
            <p class="text-[9px] uppercase tracking-[0.08em] text-on-surface-variant">Nota obtenida</p>
            <p class="mt-1 text-[30px] font-bold leading-none" :class="gradeTone(selected.grade) === 'success' ? 'text-success' : 'text-primary'">{{ selected.grade.toFixed(1) }}</p>
            <p class="text-[9px] text-on-surface-variant">de 5.0</p>
          </div>
          <div class="rounded-2xl border border-outline-variant/50 p-4">
            <p class="text-[10px] font-semibold uppercase tracking-[0.06em] text-outline">Retroalimentación</p>
            <p class="mt-1.5 text-[11px] leading-5 text-on-surface-variant">{{ selected.feedback }}</p>
          </div>
        </div>

        <div v-else class="flex items-start gap-2 rounded-xl bg-warning-soft/50 p-3">
          <AppIcon name="schedule" :size="16" class="mt-0.5 text-warning" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">La entrega está en revisión. El docente publicará la nota en los próximos días.</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="detailOpen = false">Cerrar</BaseButton>
        <BaseButton variant="outline" icon="download" @click="selected && downloadAttachment(selected)">Descargar</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
