<script setup lang="ts">
import { ref } from 'vue'
import { useDemoStore } from '@/stores/demo'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const filters = ['Todas', 'Pendiente', 'En progreso', 'Entregada', 'Calificada'] as const
type TaskFilter = (typeof filters)[number]
const filter = ref<TaskFilter>('Todas')
const search = ref('')
const subjectFilter = ref('Todas')

const subjectOptions = ['Todas']

function notConnected(message: string) {
  showToast('Módulo sin conexión', message, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Tareas y evaluaciones"
      subtitle="Crea actividades, revisa las entregas de tus estudiantes y registra las calificaciones del periodo."
      eyebrow="Docencia"
    >
      <template #actions>
        <BaseButton variant="outline" icon="download" @click="notConnected('La exportación de tareas aún no está conectada.')">Exportar</BaseButton>
        <BaseButton icon="add" @click="notConnected('La creación de tareas aún no está conectada.')">Nueva tarea</BaseButton>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Tareas activas" value="—" icon="assignment" tone="primary" trend="Sin registrar" trend-label="tareas" trend-direction="neutral" />
      <StatCard label="Entregas por calificar" value="—" icon="pending_actions" tone="warning" trend="Sin registrar" trend-label="entregas" trend-direction="neutral" />
      <StatCard label="Tasa de entrega" value="—" icon="task_alt" tone="success" trend="Sin registrar" trend-label="entregas" trend-direction="neutral" />
      <StatCard label="Tareas calificadas" value="—" icon="verified" tone="secondary" trend="Sin registrar" trend-label="tareas" trend-direction="neutral" />
    </div>

    <div class="mt-5 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-gradient-to-r from-primary-soft/70 via-surface to-warning-soft/30 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div class="flex items-start gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
          <AppIcon name="assignment_late" :size="20" />
        </div>
        <div>
          <p class="text-[12px] font-semibold text-on-surface">Panel de tareas</p>
          <p class="mt-0.5 text-[11.5px] leading-5 text-on-surface-variant">Las tareas y entregas aparecerán cuando estén registradas en la institución.</p>
        </div>
      </div>
      <BaseButton variant="soft" size="sm" icon="grading" @click="notConnected('La calificación de entregas aún no está conectada.')">Calificar</BaseButton>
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
          <span class="rounded-full px-1.5 text-[9px]" :class="filter === option ? 'bg-white/20' : 'bg-surface-container'">0</span>
        </button>
      </div>
    </BaseCard>

    <BaseCard class="mt-4">
      <EmptyState icon="assignment" title="Sin tareas registradas" description="Aún no hay actividades publicadas. Cuando la institución las registre aparecerán aquí.">
        <BaseButton icon="add" @click="notConnected('La creación de tareas aún no está conectada.')">Crear tarea</BaseButton>
      </EmptyState>
    </BaseCard>
  </div>
</template>
