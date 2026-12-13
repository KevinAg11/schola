<script setup lang="ts">
import { computed } from 'vue'
import { portalStudentName } from '@/stores/account'
import { useDemoStore } from '@/stores/demo'
import { formatDateLong } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const studentLabel = computed(() => portalStudentName.value)

function openCalendar() {
  showToast('Sin eventos registrados', 'El calendario aún no tiene información de la institución.', 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="`Tareas de ${studentLabel}`"
      subtitle="Consulta las actividades asignadas, entrega tus trabajos y revisa la retroalimentación de los docentes."
      :eyebrow="formatDateLong(new Date())"
      back-to="/portal"
      back-label="Volver al inicio"
    >
      <template #actions>
        <BaseButton variant="outline" icon="calendar_month" to="/portal/calendario">Ver calendario</BaseButton>
        <BaseButton icon="mail" to="/portal/mensajes">Escribir al docente</BaseButton>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Tareas pendientes" value="—" icon="pending_actions" tone="warning" trend="Sin registrar" trend-label="próxima entrega" trend-direction="neutral" />
      <StatCard label="Entregadas" value="—" icon="task_alt" tone="primary" trend="Sin registrar" trend-label="por el docente" trend-direction="neutral" />
      <StatCard label="Calificadas" value="—" icon="verified" tone="success" trend="Sin registrar" trend-label="promedio de tareas" trend-direction="neutral" />
      <StatCard label="Cumplimiento" value="—" icon="donut_large" tone="secondary" trend="Sin registrar" trend-label="de entregas" trend-direction="neutral" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <div class="xl:col-span-8">
        <BaseCard padding="lg">
          <EmptyState
            icon="assignment"
            title="Sin tareas registradas"
            description="Cuando los docentes asignen actividades, aparecerán aquí con su fecha de entrega y estado."
          />
        </BaseCard>
      </div>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Avance de entregas</p>
              <p class="mt-1 text-xs text-on-surface-variant">Sin información registrada</p>
            </div>
            <AppIcon name="donut_large" :size="18" class="text-outline" />
          </div>
          <div class="mt-5 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-8 text-center">
            <p class="text-[11px] font-semibold text-on-surface">Aún no hay entregas</p>
            <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">
              El progreso aparecerá cuando existan tareas asignadas.
            </p>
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
          <p class="mt-1 text-[10.5px] leading-4 text-white/65">Si tienes dudas con una actividad, escribe por mensajes y recibe orientación.</p>
          <BaseButton variant="secondary" size="sm" block class="mt-3" icon="forum" to="/portal/mensajes">Abrir mensajes</BaseButton>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Calendario</p>
              <p class="mt-1 text-xs text-on-surface-variant">Fechas de entrega</p>
            </div>
            <AppIcon name="event" :size="18" class="text-outline" />
          </div>
          <button
            type="button"
            class="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-outline-variant/60 bg-white px-3 py-2.5 text-[11px] font-semibold text-on-surface-variant transition hover:border-primary/30 hover:text-primary"
            @click="openCalendar"
          >
            <AppIcon name="calendar_month" :size="16" />
            Ver calendario
          </button>
        </BaseCard>
      </div>
    </div>
  </div>
</template>
