<script setup lang="ts">
import { ref } from 'vue'
import { useDemoStore } from '@/stores/demo'
import { formatDateLong } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const search = ref('')
const sortBy = ref<'avance' | 'promedio' | 'asistencia'>('avance')
const viewMode = ref<'grid' | 'list'>('grid')

function notConnected(message: string) {
  showToast('Módulo sin conexión', message, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Mis cursos"
      subtitle="Gestiona tus grupos, revisa el avance del periodo y accede rápido a la asistencia y las calificaciones."
      :eyebrow="formatDateLong(new Date())"
    >
      <template #actions>
        <BaseButton variant="outline" icon="download" @click="notConnected('La exportación de cursos aún no está conectada.')">Exportar</BaseButton>
        <BaseButton icon="assignment_add" to="/docente/tareas">Nueva tarea</BaseButton>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Cursos asignados" value="—" icon="school" tone="primary" trend="Sin registrar" trend-label="cursos" trend-direction="neutral" />
      <StatCard label="Estudiantes a cargo" value="—" icon="groups" tone="success" trend="Sin registrar" trend-label="estudiantes" trend-direction="neutral" />
      <StatCard label="Promedio de mis cursos" value="—" icon="grade" tone="warning" trend="Sin registrar" trend-label="escala 1.0 – 5.0" trend-direction="neutral" hint="/ 5.0" />
      <StatCard label="Asistencia promedio" value="—" icon="fact_check" tone="secondary" trend="Sin registrar" trend-label="asistencia" trend-direction="neutral" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <div class="xl:col-span-8">
        <BaseCard padding="sm">
          <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div class="relative flex-1">
              <AppIcon name="search" :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
              <input v-model="search" type="search" class="input h-10 pl-10" placeholder="Buscar curso o director..." />
            </div>
            <div class="flex items-center gap-2">
              <select v-model="sortBy" class="select h-10 min-w-[150px] text-xs">
                <option value="avance">Ordenar por avance</option>
                <option value="promedio">Ordenar por promedio</option>
                <option value="asistencia">Ordenar por asistencia</option>
              </select>
              <div class="flex rounded-lg bg-surface-low p-0.5">
                <button
                  type="button"
                  class="flex h-8 w-8 items-center justify-center rounded-md transition"
                  :class="viewMode === 'grid' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant'"
                  aria-label="Vista de tarjetas"
                  @click="viewMode = 'grid'"
                >
                  <AppIcon name="grid_view" :size="17" />
                </button>
                <button
                  type="button"
                  class="flex h-8 w-8 items-center justify-center rounded-md transition"
                  :class="viewMode === 'list' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant'"
                  aria-label="Vista de lista"
                  @click="viewMode = 'list'"
                >
                  <AppIcon name="view_list" :size="17" />
                </button>
              </div>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="mt-4">
          <EmptyState icon="school" title="Sin cursos asignados" description="Cuando la institución te asigne grupos, aparecerán aquí con su avance y estudiantes." />
        </BaseCard>
      </div>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Mis asignaturas</p>
              <p class="mt-1 text-xs text-on-surface-variant">Carga académica del periodo</p>
            </div>
            <span class="text-[10.5px] text-outline">Sin datos</span>
          </div>
          <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-8 text-center">
            <p class="text-[11px] font-semibold text-on-surface">Sin asignaturas registradas</p>
            <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">Tu carga académica aparecerá cuando esté asignada.</p>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Mi horario de hoy</p>
              <p class="mt-1 text-xs capitalize text-on-surface-variant">{{ formatDateLong(new Date()) }}</p>
            </div>
            <BaseButton variant="ghost" size="sm" icon="calendar_month" square aria-label="Ver calendario" to="/docente/calendario" />
          </div>
          <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-8 text-center">
            <p class="text-[11px] font-semibold text-on-surface">Sin bloques programados</p>
            <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">El horario de clases se mostrará cuando esté disponible.</p>
          </div>
          <BaseButton variant="outline" size="sm" block class="mt-3" to="/docente/asistencia" icon="fact_check">Registrar asistencia</BaseButton>
        </BaseCard>

        <BaseCard class="bg-gradient-to-br from-primary to-primary-container text-white" padding="lg">
          <div class="flex items-start justify-between">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <AppIcon name="auto_awesome" :size="19" />
            </div>
            <AppIcon name="north_east" :size="17" class="text-white/50" />
          </div>
          <p class="mt-4 text-[10px] uppercase tracking-[0.1em] text-white/60">Periodo académico</p>
          <p class="mt-1 text-[18px] font-bold leading-tight">Sin fechas registradas</p>
          <p class="mt-1 text-[10.5px] leading-4 text-white/65">Las fechas de cierre y entrega de notas aparecerán cuando la institución las registre.</p>
          <button class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-white/85 hover:text-white" @click="$router.push('/docente/calificaciones')">
            Ver planillas
            <AppIcon name="arrow_forward" :size="13" />
          </button>
        </BaseCard>
      </div>
    </div>
  </div>
</template>
