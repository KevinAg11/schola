<script setup lang="ts">
import { computed } from 'vue'
import { useDemoStore } from '@/stores/demo'
import {
  conversations,
  courses,
  DEMO_DATE,
  institution,
  tasks,
  teacherSchedule,
  weeklyAttendance,
} from '@/mocks/data'
import { firstName, formatDateLong, formatDateNumeric } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AreaChart from '@/components/ui/AreaChart.vue'
import BarChart from '@/components/ui/BarChart.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { currentUser, showToast } = useDemoStore()

const myCourses = courses.filter((course) => ['10°A', '10°B', '11°A'].includes(`${course.grade}${course.section}`))
const reviewTasks = tasks.filter((task) => task.status === 'Pendiente' || task.status === 'En progreso')
const unreadConversations = conversations.filter((conversation) => conversation.unread > 0)

const courseChart = {
  categories: myCourses.map((course) => `${course.grade}${course.section}`),
  data: myCourses.map((course) => course.average),
}

const pendingSubmissions = computed(() =>
  tasks
    .filter((task) => task.submissions !== undefined && task.total !== undefined)
    .map((task) => ({ ...task, pending: (task.total ?? 0) - (task.submissions ?? 0), percent: Math.round(((task.submissions ?? 0) / (task.total || 1)) * 100) })),
)

const quickActions = [
  { label: 'Asistencia', detail: 'Registrar hoy', icon: 'fact_check', to: '/docente/asistencia', tone: 'bg-success-soft text-success' },
  { label: 'Calificaciones', detail: '3 planillas', icon: 'grade', to: '/docente/calificaciones', tone: 'bg-primary-soft text-primary' },
  { label: 'Tareas', detail: '3 pendientes', icon: 'assignment', to: '/docente/tareas', tone: 'bg-warning-soft text-warning' },
  { label: 'Mensajes', detail: '2 sin leer', icon: 'mail', to: '/docente/mensajes', tone: 'bg-secondary-soft text-secondary' },
]

function requestTask() {
  showToast('Nueva tarea', 'El formulario de creación está disponible en Tareas.', 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="`Buenos días, ${firstName(currentUser.name)}`"
      :subtitle="`Este es tu día en ${institution.name}. Revisa tu agenda, registra asistencia y acompaña a tus estudiantes.`"
      :eyebrow="formatDateLong(DEMO_DATE)"
    >
      <template #actions>
        <BaseButton variant="outline" icon="assignment_add" @click="requestTask">Nueva tarea</BaseButton>
        <BaseButton icon="fact_check" to="/docente/asistencia">Tomar asistencia</BaseButton>
      </template>
    </PageHeader>

    <div class="mb-5 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-gradient-to-r from-primary-soft/75 via-surface to-warning-soft/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div class="flex items-start gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm"><AppIcon name="auto_awesome" :size="20" /></div>
        <div>
          <p class="text-[12px] font-semibold text-on-surface">Cierre del Periodo 1 · faltan 9 días</p>
          <p class="mt-0.5 text-[11.5px] leading-5 text-on-surface-variant">Tienes <span class="font-semibold text-primary">18 notas por registrar</span> y 3 tareas pendientes de calificar.</p>
        </div>
      </div>
      <BaseButton variant="soft" size="sm" to="/docente/calificaciones" trailing-icon="arrow_forward">Completar planillas</BaseButton>
    </div>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Mis cursos" value="3" icon="school" tone="primary" trend="92" trend-label="estudiantes" trend-direction="neutral" />
      <StatCard label="Promedio de mis cursos" value="4.2" icon="grade" tone="success" trend="+0.2" trend-label="vs. corte anterior" hint="/ 5.0" />
      <StatCard label="Asistencia hoy" value="94%" icon="fact_check" tone="warning" trend="+1.2%" trend-label="vs. ayer" />
      <StatCard label="Por calificar" value="18" icon="pending_actions" tone="secondary" trend="3 tareas" trend-label="abiertas" trend-direction="neutral" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-7" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Mi horario de hoy</p>
            <p class="mt-1 text-xs capitalize text-on-surface-variant">{{ formatDateLong(DEMO_DATE) }}</p>
          </div>
          <BaseBadge tone="primary" dot>5 bloques</BaseBadge>
        </div>

        <div class="relative mt-4 space-y-1">
          <div class="absolute bottom-4 left-[26px] top-4 w-px bg-outline-variant/50" />
          <div
            v-for="item in teacherSchedule"
            :key="`${item.time}-${item.subject}`"
            class="relative flex gap-3 rounded-xl p-2 transition"
            :class="item.status === 'En curso' ? 'bg-primary-soft/40' : 'hover:bg-surface-low/60'"
          >
            <div class="relative z-10 flex w-11 shrink-0 flex-col items-center pt-1">
              <span class="text-[10.5px] font-bold text-on-surface">{{ item.time }}</span>
              <span class="text-[8px] text-outline">{{ item.end }}</span>
            </div>
            <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :style="{ background: item.softColor, color: item.color }">
              <AppIcon :name="item.icon" :size="18" />
            </div>
            <div class="min-w-0 flex-1 py-0.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <p class="text-[12px] font-semibold text-on-surface">{{ item.subject }}</p>
                <span v-if="item.course !== '—'" class="rounded bg-surface-low px-1.5 py-0.5 text-[9px] font-semibold text-on-surface-variant">{{ item.course }}</span>
                <BaseBadge v-if="item.status" :tone="item.status === 'En curso' ? 'success' : 'primary'" dot>{{ item.status }}</BaseBadge>
              </div>
              <p class="mt-0.5 flex items-center gap-1 text-[9.5px] text-on-surface-variant"><AppIcon name="place" :size="11" /> {{ item.room }}</p>
            </div>
            <div v-if="item.status === 'En curso'" class="flex items-center gap-1 self-center">
              <BaseButton variant="soft" size="sm" to="/docente/asistencia">Asistencia</BaseButton>
            </div>
            <span v-else class="self-center text-[9px] text-outline">45 min</span>
          </div>
        </div>

        <div class="mt-4 flex items-center justify-between rounded-xl bg-surface-low/60 px-3 py-2.5">
          <p class="flex items-center gap-1.5 text-[10px] text-on-surface-variant"><AppIcon name="schedule" :size="14" class="text-outline" /> Próximo bloque: 8:45 a. m. · Matemáticas 10°B</p>
          <button class="text-[10px] font-semibold text-primary hover:underline" @click="showToast('Horario completo', 'La vista semanal estará disponible en la versión final.', 'info')">Ver semana</button>
        </div>
      </BaseCard>

      <div class="space-y-5 xl:col-span-5">
        <BaseCard padding="lg">
          <p class="text-[15px] font-semibold text-on-surface">Acciones rápidas</p>
          <div class="mt-3 grid grid-cols-2 gap-2.5">
            <RouterLink
              v-for="action in quickActions"
              :key="action.label"
              :to="action.to"
              class="group rounded-xl border border-outline-variant/50 p-3 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card"
            >
              <span class="flex h-9 w-9 items-center justify-center rounded-xl" :class="action.tone"><AppIcon :name="action.icon" :size="18" /></span>
              <p class="mt-2.5 text-[11.5px] font-semibold text-on-surface group-hover:text-primary">{{ action.label }}</p>
              <p class="mt-0.5 text-[9.5px] text-on-surface-variant">{{ action.detail }}</p>
            </RouterLink>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Rendimiento de mis cursos</p>
              <p class="mt-1 text-xs text-on-surface-variant">Promedio del Periodo 1</p>
            </div>
            <BaseBadge tone="success" icon="trending_up">+0.2</BaseBadge>
          </div>
          <BarChart :categories="courseChart.categories" :series="[{ name: 'Promedio', data: courseChart.data }]" :colors="['#3755c3']" :height="185" :formatter="(value: number) => value.toFixed(1)" />
        </BaseCard>
      </div>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-8" padding="none">
        <div class="flex items-start justify-between gap-3 p-5 sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Tareas por revisar</p>
            <p class="mt-1 text-xs text-on-surface-variant">Entregas pendientes de calificación en tus cursos.</p>
          </div>
          <BaseButton variant="ghost" size="sm" to="/docente/tareas" trailing-icon="arrow_forward">Ver todas</BaseButton>
        </div>
        <div class="divide-y divide-outline-variant/40">
          <div v-for="task in pendingSubmissions.slice(0, 4)" :key="task.id" class="flex items-center gap-3 px-5 py-3 transition hover:bg-surface-low/50 sm:px-6">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :style="{ background: task.softColor, color: task.color }">
              <AppIcon :name="task.icon" :size="17" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-[11.5px] font-semibold text-on-surface">{{ task.title }}</p>
              <p class="mt-0.5 text-[9.5px] text-on-surface-variant">{{ task.subject }} · vence {{ formatDateNumeric(task.dueDate) }}</p>
            </div>
            <div class="hidden w-28 sm:block">
              <div class="mb-1 flex justify-between text-[8.5px] text-on-surface-variant"><span>Entregas</span><span>{{ task.submissions }}/{{ task.total }}</span></div>
              <ProgressBar :value="task.percent" :tone="task.percent >= 80 ? 'success' : 'primary'" height="h-1.5" />
            </div>
            <BaseBadge :tone="task.pending > 10 ? 'warning' : 'primary'">{{ task.pending }} por calificar</BaseBadge>
            <BaseButton variant="ghost" size="sm" icon="arrow_forward" square aria-label="Revisar tarea" @click="showToast('Revisar entregas', `Abre la tarea ${task.title}.`, 'info')" />
          </div>
        </div>
      </BaseCard>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Mensajes recientes</p>
              <p class="mt-1 text-xs text-on-surface-variant">{{ unreadConversations.length }} sin leer</p>
            </div>
            <BaseButton variant="ghost" size="sm" icon="mail" square aria-label="Ver mensajes" to="/docente/mensajes" />
          </div>
          <div class="mt-3 space-y-1">
            <RouterLink v-for="conversation in conversations.slice(0, 3)" :key="conversation.id" to="/docente/mensajes" class="flex items-center gap-2.5 rounded-xl p-2 transition hover:bg-surface-low/60">
              <Avatar :name="conversation.name" :size="34" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-[11px] font-semibold text-on-surface">{{ conversation.name }}</p>
                <p class="truncate text-[9.5px] text-on-surface-variant">{{ conversation.preview }}</p>
              </div>
              <span v-if="conversation.unread" class="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[8px] font-bold text-white">{{ conversation.unread }}</span>
              <span v-else class="text-[8.5px] text-outline">{{ conversation.time }}</span>
            </RouterLink>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Asistencia semanal</p>
              <p class="mt-1 text-xs text-on-surface-variant">Promedio de tus cursos</p>
            </div>
            <BaseBadge tone="success">94.8%</BaseBadge>
          </div>
          <AreaChart :data="weeklyAttendance.data" :categories="weeklyAttendance.categories" :height="150" color="#00563a" name="Asistencia" :formatter="(value: number) => `${value}%`" />
        </BaseCard>
      </div>
    </div>
  </div>
</template>
