<script setup lang="ts">
import { computed } from 'vue'
import { displayName } from '@/stores/account'
import { useDemoStore } from '@/stores/demo'
import { firstName, formatDateLong } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const greetingName = computed(() => firstName(displayName.value))

const quickActions = [
  { label: 'Asistencia', detail: 'Registrar', icon: 'fact_check', to: '/docente/asistencia', tone: 'bg-success-soft text-success' },
  { label: 'Calificaciones', detail: 'Planillas', icon: 'grade', to: '/docente/calificaciones', tone: 'bg-primary-soft text-primary' },
  { label: 'Tareas', detail: 'Actividades', icon: 'assignment', to: '/docente/tareas', tone: 'bg-warning-soft text-warning' },
  { label: 'Mensajes', detail: 'Bandeja', icon: 'mail', to: '/docente/mensajes', tone: 'bg-secondary-soft text-secondary' },
]

function notConnected(message: string) {
  showToast('Módulo sin conexión', message, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="`Hola, ${greetingName}`"
      subtitle="Este es tu panel docente. Solo verás la información que la institución tenga registrada."
      :eyebrow="formatDateLong(new Date())"
    >
      <template #actions>
        <BaseButton variant="outline" icon="assignment_add" @click="notConnected('La creación de tareas aún no está conectada.')">Nueva tarea</BaseButton>
        <BaseButton icon="fact_check" to="/docente/asistencia">Tomar asistencia</BaseButton>
      </template>
    </PageHeader>

    <div class="mb-5 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-gradient-to-r from-primary-soft/75 via-surface to-warning-soft/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div class="flex items-start gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm"><AppIcon name="auto_awesome" :size="20" /></div>
        <div>
          <p class="text-[12px] font-semibold text-on-surface">Panel docente</p>
          <p class="mt-0.5 text-[11.5px] leading-5 text-on-surface-variant">Tus cursos, planillas y tareas aparecerán cuando estén registrados en la institución.</p>
        </div>
      </div>
      <BaseButton variant="soft" size="sm" to="/docente/calificaciones" trailing-icon="arrow_forward">Ver planillas</BaseButton>
    </div>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Mis cursos" value="—" icon="school" tone="primary" trend="Sin registrar" trend-label="cursos" trend-direction="neutral" />
      <StatCard label="Promedio de mis cursos" value="—" icon="grade" tone="success" trend="Sin registrar" trend-label="escala 1.0 – 5.0" trend-direction="neutral" hint="/ 5.0" />
      <StatCard label="Asistencia hoy" value="—" icon="fact_check" tone="warning" trend="Sin registrar" trend-label="asistencia" trend-direction="neutral" />
      <StatCard label="Por calificar" value="—" icon="pending_actions" tone="secondary" trend="Sin registrar" trend-label="entregas" trend-direction="neutral" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-7" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Mi horario de hoy</p>
            <p class="mt-1 text-xs capitalize text-on-surface-variant">{{ formatDateLong(new Date()) }}</p>
          </div>
          <span class="text-[10.5px] text-outline">Sin datos</span>
        </div>
        <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-14 text-center">
          <AppIcon name="schedule" :size="26" class="mx-auto text-outline" />
          <p class="mt-2 text-[11px] font-semibold text-on-surface">Sin bloques programados</p>
          <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">El horario de clases se mostrará cuando esté disponible.</p>
        </div>
        <div class="mt-4 flex items-center justify-between rounded-xl bg-surface-low/60 px-3 py-2.5">
          <p class="flex items-center gap-1.5 text-[10px] text-on-surface-variant"><AppIcon name="info" :size="14" class="text-outline" /> No hay horario registrado para hoy.</p>
          <button class="text-[10px] font-semibold text-primary hover:underline" @click="notConnected('La vista semanal del horario aún no está conectada.')">Ver semana</button>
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
              <p class="mt-1 text-xs text-on-surface-variant">Promedio del periodo</p>
            </div>
            <span class="text-[10.5px] text-outline">Sin datos</span>
          </div>
          <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-10 text-center">
            <p class="text-[11px] font-semibold text-on-surface">Sin información para graficar</p>
            <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">Los promedios aparecerán cuando existan notas registradas.</p>
          </div>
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
        <EmptyState
          icon="assignment"
          title="Sin tareas registradas"
          description="Cuando publiques actividades y recibas entregas, aparecerán aquí."
        />
      </BaseCard>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Mensajes recientes</p>
              <p class="mt-1 text-xs text-on-surface-variant">Sin mensajes nuevos</p>
            </div>
            <BaseButton variant="ghost" size="sm" icon="mail" square aria-label="Ver mensajes" to="/docente/mensajes" />
          </div>
          <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-8 text-center">
            <p class="text-[11px] font-semibold text-on-surface">Bandeja vacía</p>
            <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">Las conversaciones con familias aparecerán aquí.</p>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Asistencia semanal</p>
              <p class="mt-1 text-xs text-on-surface-variant">Promedio de tus cursos</p>
            </div>
            <span class="text-[10.5px] text-outline">Sin datos</span>
          </div>
          <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-10 text-center">
            <p class="text-[11px] font-semibold text-on-surface">Sin registros de asistencia</p>
            <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">El resumen aparecerá cuando registres la asistencia.</p>
          </div>
        </BaseCard>
      </div>
    </div>
  </div>
</template>
