<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDemoStore } from '@/stores/demo'
import {
  activityFeed,
  adminAlerts,
  attendanceByGrade,
  calendarEvents,
  DEMO_DATE,
  enrollmentTrend,
  gradeDistribution,
  institution,
} from '@/mocks/data'
import { formatDateLong, formatDateShort, firstName, formatCOP } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import AreaChart from '@/components/ui/AreaChart.vue'
import DonutChart from '@/components/ui/DonutChart.vue'
import BarChart from '@/components/ui/BarChart.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { state, currentUser, showToast } = useDemoStore()
const chartTab = ref<'matricula' | 'asistencia'>('matricula')

const attentionStudents = computed(() =>
  state.students
    .filter((student) => student.risk !== 'low')
    .sort((a, b) => a.average - b.average)
    .slice(0, 4),
)

const upcomingEvents = computed(() =>
  calendarEvents.filter((event) => event.date >= '2026-03-18').slice(0, 4),
)

const chart = computed(() =>
  chartTab.value === 'matricula'
    ? { categories: enrollmentTrend.categories, data: enrollmentTrend.data, color: '#3755c3', name: 'Estudiantes' }
    : { categories: attendanceByGrade.categories, data: attendanceByGrade.data, color: '#00563a', name: 'Asistencia' },
)

const donutSeries = [793, 27, 13, 9]
const donutLabels = ['Presentes', 'Ausentes', 'Retardos', 'Justificados']
const donutColors = ['#00563a', '#ba1a1a', '#8a5300', '#5b598c']

const eventTypeStyles = {
  academic: 'bg-primary-soft text-primary',
  family: 'bg-secondary-soft text-secondary',
  meeting: 'bg-success-soft text-success',
  holiday: 'bg-warning-soft text-warning',
  sports: 'bg-[#fbeaff] text-[#86198f]',
  security: 'bg-error-soft text-error',
}

const activityTones = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  secondary: 'bg-secondary-soft text-secondary',
  error: 'bg-error-soft text-error',
}

const alerts = adminAlerts

function exportReport() {
  showToast('Reporte preparado', 'En la versión final se descargaría un PDF ejecutivo.', 'success')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="`Buenos días, ${firstName(currentUser.name)}`"
      :subtitle="`Este es el panorama de ${institution.name} para hoy. Toma decisiones con información clara y acompaña a tu comunidad.`"
      :eyebrow="formatDateLong(DEMO_DATE)"
    >
      <template #actions>
        <BaseButton variant="outline" icon="download" @click="exportReport">Exportar reporte</BaseButton>
        <BaseButton to="/admin/estudiantes?nuevo=1" icon="person_add">Registrar estudiante</BaseButton>
      </template>
    </PageHeader>

    <div class="mb-5 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-gradient-to-r from-primary-soft/75 via-surface to-secondary-soft/45 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div class="flex items-start gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
          <AppIcon name="auto_awesome" :size="20" />
        </div>
        <div>
          <p class="text-[12px] font-semibold text-on-surface">Periodo 1 · Año escolar {{ institution.year }}</p>
          <p class="mt-0.5 text-[11.5px] leading-5 text-on-surface-variant">
            Faltan <span class="font-semibold text-primary">9 días</span> para el cierre del periodo. El 72% de los logros ya están registrados.
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3 sm:min-w-[220px]">
        <ProgressBar :value="72" height="h-2" class="flex-1" />
        <span class="text-xs font-bold text-primary">72%</span>
        <BaseButton to="/admin/calendario" variant="soft" size="sm" trailing-icon="arrow_forward">Ver calendario</BaseButton>
      </div>
    </div>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Estudiantes activos" value="842" icon="groups" tone="primary" trend="+24" trend-label="este mes" />
      <StatCard label="Asistencia hoy" value="94.2%" icon="fact_check" tone="success" trend="+1.4%" trend-label="vs. ayer" />
      <StatCard label="Promedio general" value="4.2" icon="grade" tone="warning" trend="+0.2" trend-label="vs. periodo anterior" hint="/ 5.0" />
      <StatCard label="Recaudo del mes" value="$128.4M" icon="payments" tone="primary" trend="87%" trend-label="de la meta" trend-direction="up" />
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-8" padding="lg">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Crecimiento de la comunidad</p>
            <p class="mt-1 text-xs text-on-surface-variant">Evolución de la matrícula y la asistencia institucional.</p>
          </div>
          <div class="flex rounded-lg bg-surface-low p-0.5">
            <button
              type="button"
              class="rounded-md px-3 py-1.5 text-[10.5px] font-semibold transition"
              :class="chartTab === 'matricula' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant'"
              @click="chartTab = 'matricula'"
            >
              Matrícula
            </button>
            <button
              type="button"
              class="rounded-md px-3 py-1.5 text-[10.5px] font-semibold transition"
              :class="chartTab === 'asistencia' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant'"
              @click="chartTab = 'asistencia'"
            >
              Asistencia
            </button>
          </div>
        </div>

        <div class="mt-5 flex flex-wrap items-end gap-3">
          <p class="text-[30px] font-bold leading-none tracking-[-0.04em] text-on-surface">
            {{ chartTab === 'matricula' ? '842' : '94.2%' }}
          </p>
          <span class="mb-0.5 inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-1 text-[10px] font-semibold text-success">
            <AppIcon name="trending_up" :size="13" />
            {{ chartTab === 'matricula' ? '+7.9% en el año' : '+1.4% frente a ayer' }}
          </span>
          <span class="mb-0.5 text-[11px] text-on-surface-variant">
            {{ chartTab === 'matricula' ? 'Matrícula total 2026' : 'Promedio por grado' }}
          </span>
        </div>

        <div class="mt-2">
          <AreaChart
            :data="chart.data"
            :categories="chart.categories"
            :color="chart.color"
            :name="chart.name"
            :height="236"
            :formatter="chartTab === 'asistencia' ? (value: number) => `${value}%` : undefined"
          />
        </div>
      </BaseCard>

      <BaseCard class="xl:col-span-4" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Asistencia de hoy</p>
            <p class="mt-1 text-xs text-on-surface-variant">Miércoles, 18 de marzo</p>
          </div>
          <BaseBadge tone="success" dot>En vivo</BaseBadge>
        </div>

        <div class="mt-1">
          <DonutChart :series="donutSeries" :labels="donutLabels" :colors="donutColors" :height="205" total="94.2%" total-label="Asistencia" />
        </div>

        <div class="mt-1 grid grid-cols-2 gap-x-4 gap-y-2.5">
          <div v-for="(label, index) in donutLabels" :key="label" class="flex items-center justify-between gap-2">
            <span class="flex items-center gap-1.5 text-[10.5px] text-on-surface-variant">
              <span class="h-2 w-2 rounded-full" :style="{ background: donutColors[index] }" />
              {{ label }}
            </span>
            <span class="text-[10.5px] font-semibold text-on-surface">{{ donutSeries[index] }}</span>
          </div>
        </div>

        <div class="mt-4 flex items-center justify-between rounded-xl bg-surface-low/70 px-3 py-2.5">
          <span class="text-[10.5px] text-on-surface-variant">Estudiantes con justificación</span>
          <span class="text-[11px] font-semibold text-primary">9 registros</span>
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
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Curso</th>
                <th>Promedio</th>
                <th>Asistencia</th>
                <th>Alerta</th>
                <th class="text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="student in attentionStudents" :key="student.id">
                <td>
                  <div class="flex items-center gap-2.5">
                    <Avatar :name="`${student.firstName} ${student.lastName}`" :size="34" />
                    <div class="min-w-0">
                      <p class="truncate text-[12.5px] font-semibold text-on-surface">{{ student.firstName }} {{ student.lastName }}</p>
                      <p class="text-[10px] text-on-surface-variant">{{ student.guardian }}</p>
                    </div>
                  </div>
                </td>
                <td><span class="text-[11.5px] font-medium text-on-surface">{{ student.grade }}{{ student.section }}</span></td>
                <td>
                  <span class="inline-flex items-center gap-1 text-[12px] font-bold" :class="student.average < 3.5 ? 'text-error' : 'text-warning'">
                    {{ student.average.toFixed(1) }}
                  </span>
                  <span class="text-[10px] text-outline">/ 5.0</span>
                </td>
                <td>
                  <div class="flex items-center gap-2">
                    <ProgressBar :value="student.attendance" :tone="student.attendance < 85 ? 'error' : 'warning'" height="h-1.5" class="w-14" />
                    <span class="text-[11px] font-medium text-on-surface-variant">{{ student.attendance }}%</span>
                  </div>
                </td>
                <td>
                  <BaseBadge :tone="student.risk === 'high' ? 'error' : 'warning'" dot>
                    {{ student.risk === 'high' ? 'Riesgo alto' : 'En seguimiento' }}
                  </BaseBadge>
                </td>
                <td class="text-right">
                  <RouterLink
                    :to="`/admin/estudiantes/${student.id}`"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-low hover:text-primary"
                    aria-label="Ver perfil"
                  >
                    <AppIcon name="arrow_forward" :size="17" />
                  </RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex items-center gap-2 border-t border-outline-variant/40 bg-warning-soft/25 px-5 py-3 sm:px-6">
          <AppIcon name="info" :size="16" class="text-warning" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">
            {{ attentionStudents.length }} estudiantes necesitan acompañamiento. Coordinación académica tiene 2 citaciones pendientes.
          </p>
        </div>
      </BaseCard>

      <BaseCard class="xl:col-span-4" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Próximos eventos</p>
            <p class="mt-1 text-xs text-on-surface-variant">Agenda institucional</p>
          </div>
          <BaseButton to="/admin/calendario" variant="ghost" size="sm" icon="calendar_month" square aria-label="Ver calendario" />
        </div>
        <div class="mt-4 space-y-1">
          <RouterLink
            v-for="event in upcomingEvents"
            :key="event.id"
            to="/admin/calendario"
            class="group flex gap-3 rounded-xl p-2 transition hover:bg-surface-low/70"
          >
            <div class="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border border-outline-variant/50 bg-white">
              <span class="text-[14px] font-bold leading-none text-on-surface">{{ event.date.slice(8, 10) }}</span>
              <span class="mt-0.5 text-[8px] font-semibold uppercase text-on-surface-variant">{{ formatDateShort(event.date).split(' ')[2] }}</span>
            </div>
            <div class="min-w-0 flex-1 py-0.5">
              <p class="truncate text-[11.5px] font-semibold text-on-surface group-hover:text-primary">{{ event.title }}</p>
              <p class="mt-0.5 flex items-center gap-1 text-[10px] text-on-surface-variant">
                <AppIcon name="schedule" :size="12" />
                {{ event.time }}
                <span class="text-outline">·</span>
                <span class="truncate">{{ event.location }}</span>
              </p>
            </div>
            <span class="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full" :class="eventTypeStyles[event.type]">
              <AppIcon name="event" :size="13" />
            </span>
          </RouterLink>
        </div>
        <div class="mt-3 rounded-xl bg-primary-soft/50 p-3">
          <div class="flex items-start gap-2">
            <AppIcon name="campaign" :size="17" class="mt-0.5 text-primary" />
            <p class="text-[10.5px] leading-4 text-on-surface-variant">
              <span class="font-semibold text-on-surface">Entrega de boletines:</span> 20 de marzo, 7:00 a. m. en las direcciones de grupo.
            </p>
          </div>
        </div>
      </BaseCard>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-5" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Distribución de notas</p>
            <p class="mt-1 text-xs text-on-surface-variant">Escala 1.0 – 5.0 · Todos los grados</p>
          </div>
          <BaseBadge tone="primary">Periodo 1</BaseBadge>
        </div>
        <div class="mt-3">
          <BarChart
            :categories="gradeDistribution.labels"
            :series="[{ name: 'Estudiantes', data: gradeDistribution.data }]"
            :colors="gradeDistribution.colors"
            :height="220"
            distributed
          />
        </div>
        <div class="mt-3 flex items-center justify-between rounded-xl bg-surface-low/70 px-3 py-2.5">
          <div class="flex items-center gap-2">
            <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-primary">
              <AppIcon name="workspace_premium" :size="16" />
            </span>
            <span class="text-[10.5px] text-on-surface-variant">Estudiantes con desempeño superior</span>
          </div>
          <span class="text-[12px] font-bold text-success">478</span>
        </div>
      </BaseCard>

      <BaseCard class="xl:col-span-4" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Actividad reciente</p>
            <p class="mt-1 text-xs text-on-surface-variant">Últimos movimientos</p>
          </div>
          <span class="flex h-2 w-2 rounded-full bg-success" />
        </div>
        <div class="relative mt-4 space-y-0.5">
          <div class="absolute bottom-4 left-[17px] top-4 w-px bg-outline-variant/50" />
          <div v-for="item in activityFeed.slice(0, 4)" :key="item.title" class="relative flex gap-3 rounded-xl p-1.5 transition hover:bg-surface-low/50">
            <span class="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white" :class="activityTones[item.tone as keyof typeof activityTones]">
              <AppIcon :name="item.icon" :size="16" />
            </span>
            <div class="min-w-0 flex-1 py-0.5">
              <p class="text-[11.5px] font-semibold text-on-surface">{{ item.title }}</p>
              <p class="truncate text-[10px] text-on-surface-variant">{{ item.detail }}</p>
            </div>
            <span class="whitespace-nowrap py-0.5 text-[9px] text-outline">{{ item.time }}</span>
          </div>
        </div>
      </BaseCard>

      <div class="flex flex-col gap-3.5 xl:col-span-3">
        <BaseCard padding="lg" class="flex-1">
          <p class="text-[15px] font-semibold text-on-surface">Alertas institucionales</p>
          <p class="mt-1 text-xs text-on-surface-variant">Requieren tu revisión</p>
          <div class="mt-4 space-y-2.5">
            <button
              v-for="alert in alerts"
              :key="alert.title"
              class="flex w-full items-start gap-2.5 rounded-xl border border-outline-variant/40 p-2.5 text-left transition hover:border-primary/25 hover:bg-surface-low/60"
              @click="showToast(alert.title, 'Acción simulada dentro de la maqueta.', alert.tone === 'error' ? 'warning' : 'info')"
            >
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                :class="{
                  'bg-error-soft text-error': alert.tone === 'error',
                  'bg-warning-soft text-warning': alert.tone === 'warning',
                  'bg-primary-soft text-primary': alert.tone === 'primary',
                }"
              >
                <AppIcon :name="alert.icon" :size="15" />
              </span>
              <span class="min-w-0">
                <span class="block text-[10.5px] font-semibold leading-4 text-on-surface">{{ alert.title }}</span>
                <span class="mt-0.5 block text-[9.5px] leading-4 text-on-surface-variant">{{ alert.detail }}</span>
              </span>
            </button>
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
          <p class="mt-1 text-[24px] font-bold leading-none">{{ formatCOP(18700000) }}</p>
          <button class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-white/80 transition hover:text-white" @click="$router.push('/admin/finanzas')">
            Revisar finanzas
            <AppIcon name="arrow_forward" :size="13" />
          </button>
        </BaseCard>
      </div>
    </div>
  </div>
</template>
