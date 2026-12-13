<script setup lang="ts">
import { computed } from 'vue'
import { displayName } from '@/stores/account'
import { useDemoStore } from '@/stores/demo'
import { formatDateLong, firstName } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const greetingName = computed(() => firstName(displayName.value))

function notConnected(message: string) {
  showToast('Módulo sin conexión', message, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="`Hola, ${greetingName}`"
      subtitle="Este es el panel de administración. Solo verás la información que la institución tenga registrada."
      :eyebrow="formatDateLong(new Date())"
    >
      <template #actions>
        <BaseButton variant="outline" icon="download" @click="notConnected('La exportación de reportes aún no está conectada.')">Exportar reporte</BaseButton>
        <BaseButton to="/admin/estudiantes?nuevo=1" icon="person_add">Registrar estudiante</BaseButton>
      </template>
    </PageHeader>

    <div class="mb-5 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-gradient-to-r from-primary-soft/75 via-surface to-secondary-soft/45 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div class="flex items-start gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
          <AppIcon name="auto_awesome" :size="20" />
        </div>
        <div>
          <p class="text-[12px] font-semibold text-on-surface">Panel administrativo</p>
          <p class="mt-0.5 text-[11.5px] leading-5 text-on-surface-variant">
            Las métricas institucionales se mostrarán cuando existan datos académicos y financieros registrados.
          </p>
        </div>
      </div>
      <BaseButton to="/admin/estudiantes" variant="soft" size="sm" trailing-icon="arrow_forward">Ver estudiantes</BaseButton>
    </div>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Estudiantes activos" value="—" icon="groups" tone="primary" trend="Sin registrar" trend-label="estudiantes" trend-direction="neutral" />
      <StatCard label="Asistencia hoy" value="—" icon="fact_check" tone="success" trend="Sin registrar" trend-label="asistencia" trend-direction="neutral" />
      <StatCard label="Promedio general" value="—" icon="grade" tone="warning" trend="Sin registrar" trend-label="escala 1.0 – 5.0" trend-direction="neutral" hint="/ 5.0" />
      <StatCard label="Recaudo del mes" value="—" icon="payments" tone="primary" trend="Sin registrar" trend-label="recaudo" trend-direction="neutral" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-8" padding="lg">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Crecimiento de la comunidad</p>
            <p class="mt-1 text-xs text-on-surface-variant">Evolución de la matrícula y la asistencia institucional.</p>
          </div>
          <span class="text-[10.5px] text-outline">Sin datos</span>
        </div>
        <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-16 text-center">
          <p class="text-[11px] font-semibold text-on-surface">Sin información para graficar</p>
          <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">Las métricas aparecerán cuando existan registros institucionales.</p>
        </div>
      </BaseCard>

      <BaseCard class="xl:col-span-4" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Asistencia de hoy</p>
            <p class="mt-1 text-xs capitalize text-on-surface-variant">{{ formatDateLong(new Date()) }}</p>
          </div>
          <span class="text-[10.5px] text-outline">Sin datos</span>
        </div>
        <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-12 text-center">
          <p class="text-[11px] font-semibold text-on-surface">Sin registros de asistencia</p>
          <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">El resumen del día aparecerá cuando los docentes registren la asistencia.</p>
        </div>
      </BaseCard>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-8" padding="none">
        <div class="flex items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Estudiantes que requieren atención</p>
            <p class="mt-1 text-xs text-on-surface-variant">Alertas académicas y de asistencia del periodo actual.</p>
          </div>
          <BaseButton to="/admin/estudiantes" variant="ghost" size="sm" trailing-icon="arrow_forward">Ver todos</BaseButton>
        </div>
        <EmptyState
          icon="groups"
          title="Sin estudiantes registrados"
          description="Cuando existan estudiantes con alertas académicas o de asistencia, aparecerán aquí."
        />
      </BaseCard>

      <BaseCard class="xl:col-span-4" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Próximos eventos</p>
            <p class="mt-1 text-xs text-on-surface-variant">Agenda institucional</p>
          </div>
          <BaseButton to="/admin/calendario" variant="ghost" size="sm" icon="calendar_month" square aria-label="Ver calendario" />
        </div>
        <EmptyState
          icon="event_busy"
          title="Sin eventos registrados"
          description="Las fechas y actividades del colegio aparecerán aquí."
        />
      </BaseCard>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-5" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Distribución de notas</p>
            <p class="mt-1 text-xs text-on-surface-variant">Escala 1.0 – 5.0 · Todos los grados</p>
          </div>
          <span class="text-[10.5px] text-outline">Sin datos</span>
        </div>
        <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-12 text-center">
          <p class="text-[11px] font-semibold text-on-surface">Sin información para graficar</p>
          <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">La distribución aparecerá cuando existan calificaciones registradas.</p>
        </div>
      </BaseCard>

      <BaseCard class="xl:col-span-4" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Actividad reciente</p>
            <p class="mt-1 text-xs text-on-surface-variant">Últimos movimientos</p>
          </div>
          <AppIcon name="history" :size="18" class="text-outline" />
        </div>
        <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-10 text-center">
          <p class="text-[11px] font-semibold text-on-surface">Sin actividad registrada</p>
          <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">Los movimientos de la institución aparecerán aquí.</p>
        </div>
      </BaseCard>

      <div class="flex flex-col gap-3.5 xl:col-span-3">
        <BaseCard padding="lg" class="flex-1">
          <p class="text-[15px] font-semibold text-on-surface">Alertas institucionales</p>
          <p class="mt-1 text-xs text-on-surface-variant">Requieren tu revisión</p>
          <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-8 text-center">
            <p class="text-[11px] font-semibold text-on-surface">Sin alertas</p>
            <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">No hay situaciones pendientes por revisar.</p>
          </div>
        </BaseCard>
        <BaseCard class="bg-gradient-to-br from-primary to-primary-container text-white" padding="lg">
          <div class="flex items-start justify-between">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <AppIcon name="account_balance_wallet" :size="19" />
            </div>
            <AppIcon name="north_east" :size="17" class="text-white/50" />
          </div>
          <p class="mt-4 text-[10px] font-medium uppercase tracking-[0.1em] text-white/60">Cartera pendiente</p>
          <p class="mt-1 text-[24px] font-bold leading-none">—</p>
          <p class="mt-1 text-[10px] text-white/65">Sin movimientos financieros registrados.</p>
          <button class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-white/80 transition hover:text-white" @click="$router.push('/admin/finanzas')">
            Revisar finanzas
            <AppIcon name="arrow_forward" :size="13" />
          </button>
        </BaseCard>
      </div>
    </div>
  </div>
</template>
