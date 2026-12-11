<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { TaskItem } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { tasks as seedTasks } from '@/mocks/data'
import { formatDateNumeric, gradeTone } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { state, showToast } = useDemoStore()

const tasks = ref<TaskItem[]>(seedTasks.map((task) => ({ ...task })))

const filters = ['Todas', 'Pendiente', 'En progreso', 'Entregada', 'Calificada'] as const
type TaskFilter = (typeof filters)[number]
const filter = ref<TaskFilter>('Todas')
const search = ref('')
const subjectFilter = ref('Todas')

const subjectOptions = computed(() => ['Todas', ...Array.from(new Set(tasks.value.map((task) => task.subject)))])

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  return tasks.value
    .filter((task) => (filter.value === 'Todas' ? true : task.status === filter.value))
    .filter((task) => subjectFilter.value === 'Todas' || task.subject === subjectFilter.value)
    .filter((task) => !query || `${task.title} ${task.subject} ${task.description}`.toLowerCase().includes(query))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
})

const activeTasks = computed(() => tasks.value.filter((task) => task.status === 'Pendiente' || task.status === 'En progreso'))
const pendingReviews = computed(() =>
  activeTasks.value.reduce((sum, task) => sum + Math.max(0, (task.total ?? 0) - (task.submissions ?? 0)), 0),
)
const gradedTasks = computed(() => tasks.value.filter((task) => task.status === 'Calificada').length)
const deliveryRate = computed(() => {
  const totals = tasks.value.reduce(
    (acc, task) => {
      acc.submissions += task.submissions ?? 0
      acc.total += task.total ?? 0
      return acc
    },
    { submissions: 0, total: 0 },
  )
  if (!totals.total) return 0
  return Math.round((totals.submissions / totals.total) * 100)
})

const statusTone: Record<TaskItem['status'], 'primary' | 'success' | 'warning' | 'error' | 'neutral' | 'info'> = {
  Pendiente: 'warning',
  'En progreso': 'info',
  Entregada: 'primary',
  Calificada: 'success',
}

const subjectsMeta = [
  { name: 'Matemáticas', icon: 'calculate', color: '#3755c3', softColor: '#e9edff' },
  { name: 'Ciencias Naturales', icon: 'science', color: '#00563a', softColor: '#e6f7ef' },
  { name: 'Lengua Castellana', icon: 'auto_stories', color: '#5b598c', softColor: '#efedff' },
  { name: 'Inglés', icon: 'translate', color: '#0f766e', softColor: '#e3f7f4' },
  { name: 'Ciencias Sociales', icon: 'public', color: '#8a5300', softColor: '#fff1dc' },
]

/* ---------------- Nueva tarea ---------------- */
const createOpen = ref(false)
const form = reactive({
  title: '',
  subject: 'Matemáticas',
  course: '10°A',
  dueDate: '2026-03-25',
  points: 20,
  description: '',
})

function openCreate() {
  form.title = ''
  form.subject = 'Matemáticas'
  form.course = '10°A'
  form.dueDate = '2026-03-25'
  form.points = 20
  form.description = ''
  createOpen.value = true
}

function createTask() {
  if (!form.title.trim()) {
    showToast('Falta el título', 'Escribe un nombre para la tarea que deseas publicar.', 'warning')
    return
  }
  const meta = subjectsMeta.find((item) => item.name === form.subject) ?? subjectsMeta[0]
  const courseSize = form.course === '10°A' ? 32 : form.course === '10°B' ? 30 : 28
  const task: TaskItem = {
    id: `TK-${String(tasks.value.length + 1).padStart(2, '0')}`,
    title: form.title.trim(),
    subject: form.subject,
    icon: meta.icon,
    color: meta.color,
    softColor: meta.softColor,
    dueDate: form.dueDate,
    status: 'Pendiente',
    progress: 0,
    description: form.description || 'Tarea creada desde la maqueta visual de Schola.',
    teacher: 'Carlos Mendoza',
    submissions: 0,
    total: courseSize,
  }
  tasks.value.unshift(task)
  createOpen.value = false
  showToast('Tarea publicada', `${task.title} se asignó a ${form.course}.`, 'success')
}

/* ---------------- Calificar ---------------- */
const gradeOpen = ref(false)
const selectedTask = ref<TaskItem | null>(null)
const gradeValues = reactive<Record<string, string>>({})

const reviewStudents = computed(() =>
  state.students.filter((student) => student.grade === '10°' && student.section === 'A'),
)

function openGrade(task: TaskItem) {
  selectedTask.value = task
  reviewStudents.value.forEach((student, index) => {
    gradeValues[student.id] = [4.5, 4.0, 4.2, 3.8, 4.6, 4.1, 3.9, 4.4, 4.7, 4.3][index % 10].toFixed(1)
  })
  gradeOpen.value = true
}

const gradeAverage = computed(() => {
  const values = reviewStudents.value
    .map((student) => Number(gradeValues[student.id]))
    .filter((value) => value > 0)
  if (!values.length) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
})

function saveGrades() {
  if (!selectedTask.value) return
  selectedTask.value.status = 'Calificada'
  selectedTask.value.progress = 100
  selectedTask.value.submissions = selectedTask.value.total
  selectedTask.value.grade = Math.round(gradeAverage.value * 10) / 10
  gradeOpen.value = false
  showToast('Notas registradas', `La tarea ${selectedTask.value.title} quedó calificada con promedio ${gradeAverage.value.toFixed(1)}.`, 'success')
}

function publishTask(task: TaskItem) {
  if (task.status === 'Pendiente') {
    task.status = 'En progreso'
    showToast('Tarea abierta', `${task.title} ahora recibe entregas.`, 'info')
  } else {
    showToast('Recordatorio enviado', `Se recordó a los estudiantes la entrega de ${task.title}.`, 'success')
  }
}

function downloadSubmissions(task: TaskItem) {
  showToast('Descarga simulada', `Las entregas de ${task.title} se descargarían en la versión final.`, 'info')
}

function subjectMeta(subject: string) {
  return subjectsMeta.find((item) => item.name === subject) ?? subjectsMeta[0]
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Tareas y evaluaciones"
      subtitle="Crea actividades, revisa las entregas de tus estudiantes y registra las calificaciones del periodo."
      eyebrow="Docencia · Periodo 1"
    >
      <template #actions>
        <BaseButton variant="outline" icon="download" @click="showToast('Reporte de tareas', 'La exportación estará disponible en la versión final.', 'info')">Exportar</BaseButton>
        <BaseButton icon="add" @click="openCreate">Nueva tarea</BaseButton>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Tareas activas" :value="String(activeTasks.length)" icon="assignment" tone="primary" trend="3 cursos" trend-label="asignados" trend-direction="neutral" />
      <StatCard label="Entregas por calificar" :value="String(pendingReviews)" icon="pending_actions" tone="warning" trend="18 hoy" trend-label="nuevas entregas" trend-direction="neutral" />
      <StatCard label="Tasa de entrega" :value="`${deliveryRate}%`" icon="task_alt" tone="success" trend="+4%" trend-label="vs. semana anterior" />
      <StatCard label="Tareas calificadas" :value="String(gradedTasks)" icon="verified" tone="secondary" trend="Periodo 1" trend-label="" trend-direction="neutral" />
    </div>

    <div class="mt-5 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-gradient-to-r from-primary-soft/70 via-surface to-warning-soft/30 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div class="flex items-start gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
          <AppIcon name="assignment_late" :size="20" />
        </div>
        <div>
          <p class="text-[12px] font-semibold text-on-surface">3 tareas pendientes de calificar</p>
          <p class="mt-0.5 text-[11.5px] leading-5 text-on-surface-variant">El cierre del periodo es el 27 de marzo. Prioriza las entregas de 10°A.</p>
        </div>
      </div>
      <BaseButton variant="soft" size="sm" icon="grading" @click="openGrade(activeTasks[0])">Calificar ahora</BaseButton>
    </div>

    <BaseCard class="mt-5" padding="sm">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div class="relative flex-1">
          <AppIcon name="search" :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
          <input v-model="search" type="search" class="input h-10 pl-10" placeholder="Buscar tarea por nombre o descripción..." />
        </div>
        <select v-model="subjectFilter" class="select h-10 text-xs lg:w-52">
          <option v-for="subject in subjectOptions" :key="subject" :value="subject">{{ subject === 'Todas' ? 'Todas las asignaturas' : subject }}</option>
        </select>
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
          {{ option === 'Pendiente' ? 'Pendientes' : option === 'En progreso' ? 'En progreso' : option === 'Entregada' ? 'Entregadas' : option === 'Calificada' ? 'Calificadas' : 'Todas' }}
          <span class="rounded-full px-1.5 text-[9px]" :class="filter === option ? 'bg-white/20' : 'bg-surface-container'">
            {{ option === 'Todas' ? tasks.length : tasks.filter((task) => task.status === option).length }}
          </span>
        </button>
      </div>
    </BaseCard>

    <div v-if="filtered.length" class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <BaseCard v-for="task in filtered" :key="task.id" padding="lg" hover class="flex flex-col">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" :style="{ background: task.softColor, color: task.color }">
              <AppIcon :name="task.icon" :size="21" />
            </span>
            <div class="min-w-0">
              <p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">{{ task.subject }}</p>
              <p class="mt-0.5 truncate text-[13px] font-semibold text-on-surface">{{ task.title }}</p>
            </div>
          </div>
          <BaseBadge :tone="statusTone[task.status]" dot>{{ task.status }}</BaseBadge>
        </div>

        <p class="mt-3 line-clamp-2 text-[11.5px] leading-5 text-on-surface-variant">{{ task.description }}</p>

        <div class="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-surface-low/70 p-3">
          <div>
            <p class="text-[9px] text-on-surface-variant">Entrega</p>
            <p class="mt-1 text-[11px] font-semibold text-on-surface">{{ formatDateNumeric(task.dueDate) }}</p>
          </div>
          <div>
            <p class="text-[9px] text-on-surface-variant">Entregas</p>
            <p class="mt-1 text-[11px] font-semibold text-on-surface">{{ task.submissions ?? 0 }} / {{ task.total ?? 0 }}</p>
          </div>
          <div>
            <p class="text-[9px] text-on-surface-variant">Promedio</p>
            <p class="mt-1 text-[11px] font-semibold" :class="task.grade ? 'text-success' : 'text-outline'">{{ task.grade ? task.grade.toFixed(1) : '—' }}</p>
          </div>
        </div>

        <div class="mt-3">
          <div class="mb-1 flex items-center justify-between text-[9.5px] text-on-surface-variant">
            <span>Progreso de entregas</span>
            <span class="font-semibold text-on-surface">{{ task.progress }}%</span>
          </div>
          <ProgressBar :value="task.progress" :tone="task.progress >= 80 ? 'success' : task.progress >= 40 ? 'primary' : 'warning'" height="h-1.5" />
        </div>

        <div class="mt-4 flex items-center justify-between gap-2 border-t border-outline-variant/40 pt-3">
          <span class="flex items-center gap-1 text-[9.5px] text-on-surface-variant">
            <AppIcon name="person" :size="13" class="text-outline" />
            {{ task.teacher }}
          </span>
          <div class="flex items-center gap-1">
            <BaseButton variant="ghost" size="sm" icon="download" square aria-label="Descargar entregas" @click="downloadSubmissions(task)" />
            <BaseButton variant="outline" size="sm" icon="edit_note" @click="publishTask(task)">{{ task.status === 'Pendiente' ? 'Abrir' : 'Recordar' }}</BaseButton>
            <BaseButton variant="soft" size="sm" icon="grading" @click="openGrade(task)">Calificar</BaseButton>
          </div>
        </div>
      </BaseCard>
    </div>
    <BaseCard v-else class="mt-4">
      <EmptyState icon="assignment" title="Sin tareas" description="No hay tareas que coincidan con el filtro o la búsqueda actual.">
        <BaseButton icon="add" @click="openCreate">Crear tarea</BaseButton>
      </EmptyState>
    </BaseCard>

    <!-- Modal nueva tarea -->
    <BaseModal v-model="createOpen" title="Nueva tarea" description="Publica una actividad para uno de tus cursos. Solo se guarda en la maqueta." size="lg">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="sm:col-span-2">
          <label class="label">Título de la tarea</label>
          <input v-model="form.title" class="input" placeholder="Ej. Taller de funciones cuadráticas" />
        </div>
        <div>
          <label class="label">Asignatura</label>
          <select v-model="form.subject" class="select">
            <option v-for="subject in subjectsMeta" :key="subject.name" :value="subject.name">{{ subject.name }}</option>
          </select>
        </div>
        <div>
          <label class="label">Curso</label>
          <select v-model="form.course" class="select">
            <option>10°A</option>
            <option>10°B</option>
            <option>11°A</option>
          </select>
        </div>
        <div>
          <label class="label">Fecha de entrega</label>
          <input v-model="form.dueDate" type="date" class="input" />
        </div>
        <div>
          <label class="label">Puntaje</label>
          <input v-model.number="form.points" type="number" min="1" class="input" />
        </div>
        <div class="sm:col-span-2">
          <label class="label">Descripción</label>
          <textarea v-model="form.description" class="textarea" rows="3" placeholder="Indica las instrucciones y los criterios de evaluación..." />
        </div>
        <div class="sm:col-span-2 flex items-start gap-2 rounded-xl bg-surface-low/70 p-3">
          <AppIcon name="info" :size="16" class="mt-0.5 text-primary" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">La tarea se publicará de inmediato y aparecerá en el portal de las familias.</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="createOpen = false">Cancelar</BaseButton>
        <BaseButton icon="send" @click="createTask">Publicar tarea</BaseButton>
      </template>
    </BaseModal>

    <!-- Modal calificar -->
    <BaseModal v-model="gradeOpen" :title="selectedTask ? `Calificar · ${selectedTask.title}` : 'Calificar tarea'" description="Registra las notas de la muestra de estudiantes de 10°A." size="xl">
      <div v-if="selectedTask" class="space-y-4">
        <div class="flex flex-col gap-3 rounded-2xl bg-surface-low/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-3">
            <span class="flex h-11 w-11 items-center justify-center rounded-xl" :style="{ background: selectedTask.softColor, color: selectedTask.color }">
              <AppIcon :name="selectedTask.icon" :size="21" />
            </span>
            <div>
              <p class="text-[12.5px] font-semibold text-on-surface">{{ selectedTask.subject }}</p>
              <p class="text-[10px] text-on-surface-variant">Entrega: {{ formatDateNumeric(selectedTask.dueDate) }}</p>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="text-center">
              <p class="text-[9px] uppercase tracking-[0.08em] text-outline">Promedio</p>
              <p class="text-[20px] font-bold" :class="gradeAverage >= 4 ? 'text-success' : gradeAverage >= 3.5 ? 'text-warning' : 'text-error'">{{ gradeAverage.toFixed(1) }}</p>
            </div>
            <BaseBadge :tone="selectedTask.submissions && selectedTask.total ? 'primary' : 'warning'">{{ selectedTask.submissions ?? 0 }}/{{ selectedTask.total ?? 0 }} entregas</BaseBadge>
          </div>
        </div>

        <div class="overflow-x-auto rounded-xl border border-outline-variant/50">
          <table class="w-full min-w-[520px] text-left">
            <thead class="bg-surface-low">
              <tr>
                <th class="px-4 py-2.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">Estudiante</th>
                <th class="px-3 py-2.5 text-center text-[9.5px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">Entrega</th>
                <th class="px-3 py-2.5 text-center text-[9.5px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">Nota (1.0 – 5.0)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="student in reviewStudents" :key="student.id" class="border-t border-outline-variant/30">
                <td class="px-4 py-2.5">
                  <div class="flex items-center gap-2.5">
                    <Avatar :name="`${student.firstName} ${student.lastName}`" :size="30" />
                    <div class="min-w-0">
                      <p class="truncate text-[11px] font-semibold text-on-surface">{{ student.firstName }} {{ student.lastName }}</p>
                      <p class="text-[9px] text-on-surface-variant">{{ student.id }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-3 py-2.5 text-center">
                  <BaseBadge tone="success" dot>Recibida</BaseBadge>
                </td>
                <td class="px-3 py-2.5 text-center">
                  <input
                    v-model="gradeValues[student.id]"
                    type="number"
                    min="1"
                    max="5"
                    step="0.1"
                    class="h-8 w-20 rounded-lg border border-outline-variant/70 bg-white px-2 text-center text-[11.5px] font-semibold text-on-surface outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                    :class="gradeTone(Number(gradeValues[student.id])) === 'success' ? 'text-success' : gradeTone(Number(gradeValues[student.id])) === 'warning' ? 'text-warning' : 'text-on-surface'"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-start gap-2 rounded-xl bg-info-soft/60 p-3">
          <AppIcon name="info" :size="16" class="mt-0.5 text-info" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">Las notas se registran de forma simulada. En la versión final se sincronizarían con la planilla del periodo.</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="gradeOpen = false">Cancelar</BaseButton>
        <BaseButton icon="save" @click="saveGrades">Guardar calificaciones</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
