<script setup lang="ts">
import { computed, ref } from 'vue'
import { role as accountRole } from '@/stores/account'
import { useDemoStore } from '@/stores/demo'
import { formatDateLong, formatDateMonth } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const isPortal = computed(() => accountRole.value === 'student' || accountRole.value === 'guardian')
const isAdmin = computed(() => accountRole.value === 'admin')
const isTeacher = computed(() => accountRole.value === 'teacher')
const canCreate = computed(() => isAdmin.value || isTeacher.value)

const today = new Date()
const currentMonth = ref(new Date(today.getFullYear(), today.getMonth(), 1))
const selectedDate = ref(
  `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`,
)

const monthLabel = computed(() => formatDateMonth(currentMonth.value))
const weekdayLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

interface CalendarCell {
  key: string
  day: number | null
  date: string
  weekend: boolean
}

const calendarCells = computed<CalendarCell[]>(() => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()
  const firstWeekday = new Date(year, month, 1).getDay()
  const offset = (firstWeekday + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: CalendarCell[] = []

  for (let index = 0; index < offset; index++) {
    cells.push({ key: `blank-start-${index}`, day: null, date: '', weekend: false })
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const weekday = new Date(year, month, day).getDay()
    cells.push({ key: date, day, date, weekend: weekday === 0 || weekday === 6 })
  }

  while (cells.length % 7 !== 0) {
    cells.push({ key: `blank-end-${cells.length}`, day: null, date: '', weekend: false })
  }

  return cells
})

const selectedDateLabel = computed(() =>
  selectedDate.value ? formatDateLong(new Date(`${selectedDate.value}T12:00:00`)) : 'Selecciona un día',
)

function changeMonth(delta: number) {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() + delta, 1)
  const firstDate = `${currentMonth.value.getFullYear()}-${String(currentMonth.value.getMonth() + 1).padStart(2, '0')}-01`
  selectedDate.value = firstDate
}

function goToday() {
  const now = new Date()
  currentMonth.value = new Date(now.getFullYear(), now.getMonth(), 1)
  selectedDate.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function selectDay(cell: CalendarCell) {
  if (!cell.day) return
  selectedDate.value = cell.date
}

function notConnected(message: string) {
  showToast('Módulo sin conexión', message, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Calendario institucional"
      :subtitle="isPortal ? 'Consulta las fechas clave, reuniones y actividades registradas por la institución.' : 'Organiza la agenda académica, las reuniones y los eventos de la comunidad educativa.'"
      eyebrow="Agenda escolar"
    >
      <template #actions>
        <BaseButton variant="outline" icon="sync" @click="notConnected('La sincronización del calendario aún no está conectada.')">Sincronizar</BaseButton>
        <BaseButton v-if="canCreate" icon="add" @click="notConnected('La creación de eventos aún no está conectada.')">Nuevo evento</BaseButton>
        <BaseButton v-else icon="event_available" @click="notConnected('La confirmación de asistencia aún no está conectada.')">Confirmar asistencia</BaseButton>
      </template>
    </PageHeader>

    <div class="mt-4 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-8" padding="lg">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="text-[17px] font-semibold capitalize text-on-surface">{{ monthLabel }}</p>
            <p class="mt-1 text-xs text-on-surface-variant">Sin eventos programados este mes</p>
          </div>
          <div class="flex items-center gap-1.5">
            <BaseButton variant="outline" size="sm" @click="goToday">Hoy</BaseButton>
            <button class="flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/60 text-on-surface-variant transition hover:bg-surface-low" aria-label="Mes anterior" @click="changeMonth(-1)">
              <AppIcon name="chevron_left" :size="17" />
            </button>
            <button class="flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/60 text-on-surface-variant transition hover:bg-surface-low" aria-label="Mes siguiente" @click="changeMonth(1)">
              <AppIcon name="chevron_right" :size="17" />
            </button>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-7 gap-1">
          <div v-for="day in weekdayLabels" :key="day" class="pb-1 text-center text-[9px] font-bold uppercase tracking-[0.06em] text-outline">{{ day }}</div>
          <button
            v-for="cell in calendarCells"
            :key="cell.key"
            type="button"
            class="min-h-[64px] rounded-xl border p-1.5 text-left transition sm:min-h-[86px] sm:p-2"
            :class="[
              !cell.day ? 'cursor-default border-transparent' : 'hover:border-primary/30 hover:bg-primary-soft/20',
              cell.day ? 'border-outline-variant/40 bg-white' : '',
              cell.date === selectedDate ? 'border-primary/50 bg-primary-soft/30 ring-1 ring-primary/20' : '',
              cell.weekend && cell.day ? 'bg-surface-low/40' : '',
            ]"
            :disabled="!cell.day"
            @click="selectDay(cell)"
          >
            <template v-if="cell.day">
              <span
                class="flex h-5 w-5 items-center justify-center rounded-full text-[10.5px] font-semibold"
                :class="cell.date === selectedDate ? 'bg-primary text-white' : 'text-on-surface'"
              >
                {{ cell.day }}
              </span>
            </template>
          </button>
        </div>
      </BaseCard>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Agenda del día</p>
              <p class="mt-1 text-[11px] capitalize text-on-surface-variant">{{ selectedDateLabel }}</p>
            </div>
            <span class="text-[10.5px] text-outline">Sin datos</span>
          </div>
          <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-8 text-center">
            <AppIcon name="event_available" :size="24" class="mx-auto text-outline" />
            <p class="mt-2 text-[11px] font-semibold text-on-surface">Sin eventos programados</p>
            <p class="mt-0.5 text-[10px] text-on-surface-variant">Selecciona otro día o consulta más tarde.</p>
          </div>
        </BaseCard>

        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Próximos eventos</p>
              <p class="mt-1 text-xs text-on-surface-variant">Lo que viene en la agenda</p>
            </div>
            <AppIcon name="calendar_month" :size="18" class="text-outline" />
          </div>
          <EmptyState
            icon="event_busy"
            title="Sin eventos registrados"
            description="Las fechas y actividades del colegio aparecerán aquí."
          />
        </BaseCard>

        <BaseCard v-if="isPortal" padding="lg" class="bg-gradient-to-br from-primary to-primary-container text-white">
          <div class="flex items-start justify-between">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><AppIcon name="family_restroom" :size="19" /></div>
            <AppIcon name="north_east" :size="17" class="text-white/50" />
          </div>
          <p class="mt-4 text-[10px] uppercase tracking-[0.1em] text-white/60">Eventos para familias</p>
          <p class="mt-1 text-[18px] font-bold leading-tight">Sin encuentros registrados</p>
          <p class="mt-1 text-[10.5px] leading-4 text-white/65">Las reuniones y escuelas de familias aparecerán cuando la institución las registre.</p>
        </BaseCard>
      </div>
    </div>
  </div>
</template>
