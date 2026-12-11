<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { CalendarEvent } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { calendarEvents, DEMO_DATE, institution } from '@/mocks/data'
import { formatDateLong, formatDateMonth, formatDateNumeric, formatDateShort } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { state, showToast } = useDemoStore()

const isPortal = computed(() => state.role === 'portal')
const isAdmin = computed(() => state.role === 'admin')
const isTeacher = computed(() => state.role === 'teacher')
const canCreate = computed(() => isAdmin.value || isTeacher.value)

const events = ref<CalendarEvent[]>(calendarEvents.map((event) => ({ ...event })))
const currentMonth = ref(new Date(2026, 2, 1))
const selectedDate = ref('2026-03-18')
const filter = ref<'all' | CalendarEvent['type']>('all')
const detailOpen = ref(false)
const selectedEvent = ref<CalendarEvent | null>(null)
const createOpen = ref(false)

const monthLabel = computed(() => formatDateMonth(currentMonth.value))
const weekdayLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

const typeConfig: Record<CalendarEvent['type'], { label: string; short: string; chip: string; dot: string; tile: string }> = {
  academic: { label: 'Académico', short: 'Académico', chip: 'bg-primary-soft text-primary', dot: 'bg-primary', tile: 'bg-primary-soft text-primary' },
  family: { label: 'Familia', short: 'Familia', chip: 'bg-secondary-soft text-secondary', dot: 'bg-secondary', tile: 'bg-secondary-soft text-secondary' },
  meeting: { label: 'Reunión', short: 'Reunión', chip: 'bg-success-soft text-success', dot: 'bg-success', tile: 'bg-success-soft text-success' },
  holiday: { label: 'Festivo', short: 'Festivo', chip: 'bg-warning-soft text-warning', dot: 'bg-warning', tile: 'bg-warning-soft text-warning' },
  sports: { label: 'Deporte', short: 'Deporte', chip: 'bg-[#fbeaff] text-[#86198f]', dot: 'bg-[#a21caf]', tile: 'bg-[#fbeaff] text-[#86198f]' },
  security: { label: 'Seguridad', short: 'Seguridad', chip: 'bg-error-soft text-error', dot: 'bg-error', tile: 'bg-error-soft text-error' },
}

const typeFilters: Array<{ id: 'all' | CalendarEvent['type']; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'academic', label: 'Académico' },
  { id: 'family', label: 'Familia' },
  { id: 'meeting', label: 'Reunión' },
  { id: 'sports', label: 'Deporte' },
  { id: 'security', label: 'Seguridad' },
  { id: 'holiday', label: 'Festivo' },
]

const filteredEvents = computed(() =>
  filter.value === 'all' ? events.value : events.value.filter((event) => event.type === filter.value),
)

interface CalendarCell {
  key: string
  day: number | null
  date: string
  weekend: boolean
  events: CalendarEvent[]
}

const calendarCells = computed<CalendarCell[]>(() => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()
  const firstWeekday = new Date(year, month, 1).getDay()
  const offset = (firstWeekday + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: CalendarCell[] = []

  for (let index = 0; index < offset; index++) {
    cells.push({ key: `blank-start-${index}`, day: null, date: '', weekend: false, events: [] })
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const weekday = new Date(year, month, day).getDay()
    cells.push({
      key: date,
      day,
      date,
      weekend: weekday === 0 || weekday === 6,
      events: filteredEvents.value.filter((event) => event.date === date || event.endDate === date),
    })
  }

  while (cells.length % 7 !== 0) {
    cells.push({ key: `blank-end-${cells.length}`, day: null, date: '', weekend: false, events: [] })
  }

  return cells
})

const selectedDateEvents = computed(() =>
  filteredEvents.value
    .filter((event) => event.date === selectedDate.value)
    .sort((a, b) => a.time.localeCompare(b.time)),
)

const selectedDateLabel = computed(() =>
  selectedDate.value ? formatDateLong(new Date(`${selectedDate.value}T12:00:00`)) : 'Selecciona un día',
)

const upcomingEvents = computed(() =>
  [...filteredEvents.value]
    .filter((event) => event.date >= '2026-03-18')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5),
)

const monthEventCount = computed(() =>
  filteredEvents.value.filter((event) => event.date.slice(0, 7) === `${currentMonth.value.getFullYear()}-${String(currentMonth.value.getMonth() + 1).padStart(2, '0')}`).length,
)

const familyEvents = computed(() => filteredEvents.value.filter((event) => event.type === 'family' || event.type === 'meeting'))

function changeMonth(delta: number) {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() + delta, 1)
  const firstDate = `${currentMonth.value.getFullYear()}-${String(currentMonth.value.getMonth() + 1).padStart(2, '0')}-01`
  selectedDate.value = firstDate
}

function goToday() {
  currentMonth.value = new Date(2026, 2, 1)
  selectedDate.value = '2026-03-18'
}

function selectDay(cell: CalendarCell) {
  if (!cell.day) return
  selectedDate.value = cell.date
}

function openEvent(event: CalendarEvent) {
  selectedEvent.value = event
  detailOpen.value = true
}

function synchronize() {
  showToast('Calendario sincronizado', 'Los eventos se actualizaron con la agenda institucional.', 'success')
}

const eventForm = reactive({
  title: '',
  date: '2026-03-18',
  time: '8:00 a. m.',
  type: 'academic' as CalendarEvent['type'],
  location: '',
  audience: 'Comunidad educativa',
  description: '',
})

function resetForm() {
  Object.assign(eventForm, {
    title: '',
    date: selectedDate.value || '2026-03-18',
    time: '8:00 a. m.',
    type: 'academic',
    location: '',
    audience: 'Comunidad educativa',
    description: '',
  })
}

function openCreate() {
  resetForm()
  createOpen.value = true
}

function createEvent() {
  if (!eventForm.title.trim() || !eventForm.location.trim()) {
    showToast('Datos incompletos', 'Escribe un título y un lugar para el evento.', 'warning')
    return
  }
  const event: CalendarEvent = {
    id: `EV-${String(events.value.length + 1).padStart(2, '0')}`,
    title: eventForm.title.trim(),
    date: eventForm.date,
    time: eventForm.time,
    type: eventForm.type,
    location: eventForm.location.trim(),
    audience: eventForm.audience,
    description: eventForm.description || 'Evento creado desde la maqueta visual de Schola.',
  }
  events.value.push(event)
  createOpen.value = false
  selectedDate.value = event.date
  currentMonth.value = new Date(`${event.date}T12:00:00`)
  showToast('Evento creado', `${event.title} se agregó al calendario institucional.`, 'success')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Calendario institucional"
      :subtitle="isPortal ? 'Consulta las fechas clave, reuniones y actividades para acompañar a Camila.' : 'Organiza la agenda académica, las reuniones y los eventos de la comunidad educativa.'"
      :eyebrow="`${institution.name} · ${institution.year}`"
    >
      <template #actions>
        <BaseButton variant="outline" icon="sync" @click="synchronize">Sincronizar</BaseButton>
        <BaseButton v-if="canCreate" icon="add" @click="openCreate">Nuevo evento</BaseButton>
        <BaseButton v-else icon="event_available" @click="showToast('Confirmar asistencia', 'La confirmación es simulada en esta maqueta.', 'success')">Confirmar asistencia</BaseButton>
      </template>
    </PageHeader>

    <div class="flex flex-wrap items-center gap-1.5">
      <button
        v-for="option in typeFilters"
        :key="option.id"
        type="button"
        class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10.5px] font-semibold transition"
        :class="filter === option.id ? 'border-primary bg-primary text-white' : 'border-outline-variant/60 bg-white text-on-surface-variant hover:border-primary/30 hover:text-primary'"
        @click="filter = option.id"
      >
        <span
          v-if="option.id !== 'all'"
          class="h-1.5 w-1.5 rounded-full"
          :class="filter === option.id ? 'bg-white' : typeConfig[option.id].dot"
        />
        {{ option.label }}
      </button>
    </div>

    <div class="mt-4 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-8" padding="lg">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="text-[17px] font-semibold capitalize text-on-surface">{{ monthLabel }}</p>
            <p class="mt-1 text-xs text-on-surface-variant">{{ monthEventCount }} eventos programados este mes</p>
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
              cell.day && cell.date !== selectedDate && cell.date !== '2026-03-18' ? 'border-outline-variant/40 bg-white' : '',
              cell.date === selectedDate ? 'border-primary/50 bg-primary-soft/30 ring-1 ring-primary/20' : '',
              cell.weekend && cell.day ? 'bg-surface-low/40' : '',
            ]"
            :disabled="!cell.day"
            @click="selectDay(cell)"
          >
            <template v-if="cell.day">
              <div class="flex items-center justify-between">
                <span
                  class="flex h-5 w-5 items-center justify-center rounded-full text-[10.5px] font-semibold"
                  :class="cell.date === '2026-03-18' ? 'bg-primary text-white' : 'text-on-surface'"
                >
                  {{ cell.day }}
                </span>
                <span v-if="cell.events.length" class="text-[8px] font-semibold text-outline">{{ cell.events.length }}</span>
              </div>
              <div class="mt-1 space-y-0.5">
                <div
                  v-for="event in cell.events.slice(0, 2)"
                  :key="event.id"
                  class="flex items-center gap-1 rounded px-1 py-0.5"
                  :class="typeConfig[event.type].chip"
                >
                  <span class="h-1 w-1 shrink-0 rounded-full" :class="typeConfig[event.type].dot" />
                  <span class="truncate text-[7.5px] font-semibold sm:text-[8px]">{{ event.title }}</span>
                </div>
                <p v-if="cell.events.length > 2" class="px-1 text-[7.5px] font-medium text-on-surface-variant">+{{ cell.events.length - 2 }} más</p>
              </div>
            </template>
          </button>
        </div>

        <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-outline-variant/40 pt-3 text-[9px] text-on-surface-variant">
          <span v-for="(config, key) in typeConfig" :key="key" class="flex items-center gap-1.5">
            <span class="h-2 w-2 rounded-full" :class="config.dot" />
            {{ config.label }}
          </span>
        </div>
      </BaseCard>

      <div class="space-y-5 xl:col-span-4">
        <BaseCard padding="lg">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Agenda del día</p>
              <p class="mt-1 text-[11px] capitalize text-on-surface-variant">{{ selectedDateLabel }}</p>
            </div>
            <BaseBadge tone="primary">{{ selectedDateEvents.length }} eventos</BaseBadge>
          </div>

          <div v-if="selectedDateEvents.length" class="mt-4 space-y-2">
            <button
              v-for="event in selectedDateEvents"
              :key="event.id"
              type="button"
              class="flex w-full items-start gap-3 rounded-xl border border-outline-variant/40 p-2.5 text-left transition hover:border-primary/25 hover:bg-surface-low/60"
              @click="openEvent(event)"
            >
              <div class="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl" :class="typeConfig[event.type].tile">
                <AppIcon :name="event.type === 'family' ? 'family_restroom' : event.type === 'sports' ? 'sports_soccer' : event.type === 'holiday' ? 'beach_access' : event.type === 'security' ? 'shield' : event.type === 'meeting' ? 'groups' : 'event'" :size="18" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate text-[11.5px] font-semibold text-on-surface">{{ event.title }}</p>
                <p class="mt-0.5 flex items-center gap-1 text-[9.5px] text-on-surface-variant"><AppIcon name="schedule" :size="12" /> {{ event.time }}</p>
                <p class="mt-0.5 flex items-center gap-1 truncate text-[9.5px] text-on-surface-variant"><AppIcon name="place" :size="12" /> {{ event.location }}</p>
              </div>
            </button>
          </div>
          <div v-else class="mt-4 rounded-xl bg-surface-low/60 p-4 text-center">
            <AppIcon name="event_available" :size="24" class="mx-auto text-outline" />
            <p class="mt-2 text-[11px] font-semibold text-on-surface">Sin eventos programados</p>
            <p class="mt-0.5 text-[10px] text-on-surface-variant">Selecciona otro día o crea un evento.</p>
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
          <div class="mt-3 space-y-1">
            <button
              v-for="event in upcomingEvents"
              :key="event.id"
              type="button"
              class="group flex w-full gap-2.5 rounded-xl p-1.5 text-left transition hover:bg-surface-low/70"
              @click="openEvent(event)"
            >
              <div class="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl border border-outline-variant/50 bg-white">
                <span class="text-[12px] font-bold leading-none text-on-surface">{{ event.date.slice(8, 10) }}</span>
                <span class="mt-0.5 text-[7px] font-semibold uppercase text-on-surface-variant">{{ formatDateShort(event.date).split(' ')[2] }}</span>
              </div>
              <div class="min-w-0 flex-1 py-0.5">
                <p class="truncate text-[11px] font-semibold text-on-surface group-hover:text-primary">{{ event.title }}</p>
                <p class="mt-0.5 text-[9px] text-on-surface-variant">{{ event.time }} · {{ event.location }}</p>
              </div>
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" :class="typeConfig[event.type].dot" />
            </button>
          </div>
        </BaseCard>

        <BaseCard v-if="isPortal" padding="lg" class="bg-gradient-to-br from-primary to-primary-container text-white">
          <div class="flex items-start justify-between">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><AppIcon name="family_restroom" :size="19" /></div>
            <AppIcon name="north_east" :size="17" class="text-white/50" />
          </div>
          <p class="mt-4 text-[10px] uppercase tracking-[0.1em] text-white/60">Eventos para familias</p>
          <p class="mt-1 text-[18px] font-bold leading-tight">{{ familyEvents.length }} encuentros este periodo</p>
          <p class="mt-1 text-[10.5px] leading-4 text-white/65">Reuniones y escuela de familias programadas por la institución.</p>
          <button class="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-white/85 hover:text-white" @click="filter = 'family'">
            Ver solo familia
            <AppIcon name="arrow_forward" :size="13" />
          </button>
        </BaseCard>
      </div>
    </div>

    <!-- Detalle del evento -->
    <BaseModal v-model="detailOpen" :title="selectedEvent?.title ?? 'Detalle del evento'" description="Información general del evento institucional." size="md">
      <div v-if="selectedEvent" class="space-y-4">
        <div class="flex items-center gap-3">
          <span class="flex h-12 w-12 items-center justify-center rounded-2xl" :class="typeConfig[selectedEvent.type].tile">
            <AppIcon name="event" :size="24" />
          </span>
          <div>
            <BaseBadge :tone="selectedEvent.type === 'holiday' ? 'warning' : selectedEvent.type === 'security' ? 'error' : selectedEvent.type === 'family' ? 'secondary' : 'primary'">
              {{ typeConfig[selectedEvent.type].label }}
            </BaseBadge>
            <p class="mt-1.5 text-[11px] text-on-surface-variant">{{ selectedEvent.audience }}</p>
          </div>
        </div>

        <p class="text-[12px] leading-6 text-on-surface-variant">{{ selectedEvent.description }}</p>

        <div class="grid grid-cols-1 gap-2.5 rounded-xl bg-surface-low/70 p-3 sm:grid-cols-2">
          <div class="flex items-center gap-2"><AppIcon name="calendar_month" :size="16" class="text-primary" /><div><p class="text-[9px] uppercase tracking-[0.08em] text-outline">Fecha</p><p class="text-[11px] font-medium text-on-surface">{{ formatDateLong(new Date(`${selectedEvent.date}T12:00:00`)) }}</p></div></div>
          <div class="flex items-center gap-2"><AppIcon name="schedule" :size="16" class="text-primary" /><div><p class="text-[9px] uppercase tracking-[0.08em] text-outline">Hora</p><p class="text-[11px] font-medium text-on-surface">{{ selectedEvent.time }}</p></div></div>
          <div class="flex items-center gap-2"><AppIcon name="place" :size="16" class="text-primary" /><div><p class="text-[9px] uppercase tracking-[0.08em] text-outline">Lugar</p><p class="text-[11px] font-medium text-on-surface">{{ selectedEvent.location }}</p></div></div>
          <div class="flex items-center gap-2"><AppIcon name="groups" :size="16" class="text-primary" /><div><p class="text-[9px] uppercase tracking-[0.08em] text-outline">Dirigido a</p><p class="text-[11px] font-medium text-on-surface">{{ selectedEvent.audience }}</p></div></div>
        </div>

        <div class="flex items-start gap-2 rounded-xl bg-info-soft/60 p-3">
          <AppIcon name="notifications" :size="16" class="mt-0.5 text-info" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">Recibirás un recordatorio simulado un día antes del evento.</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="detailOpen = false">Cerrar</BaseButton>
        <BaseButton icon="calendar_add_on" @click="showToast('Evento agregado', 'Se agregó a tu calendario personal de la maqueta.', 'success')">Agregar a mi calendario</BaseButton>
      </template>
    </BaseModal>

    <!-- Crear evento -->
    <BaseModal v-model="createOpen" title="Crear evento" description="Agenda una nueva actividad para la comunidad educativa." size="lg">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="sm:col-span-2">
          <label class="label">Título del evento</label>
          <input v-model="eventForm.title" class="input" placeholder="Ej. Reunión de acudientes 10°A" />
        </div>
        <div>
          <label class="label">Fecha</label>
          <input v-model="eventForm.date" type="date" class="input" />
        </div>
        <div>
          <label class="label">Hora</label>
          <input v-model="eventForm.time" class="input" placeholder="Ej. 8:00 a. m." />
        </div>
        <div>
          <label class="label">Tipo de evento</label>
          <select v-model="eventForm.type" class="select">
            <option v-for="option in typeFilters.filter((item) => item.id !== 'all')" :key="option.id" :value="option.id">{{ option.label }}</option>
          </select>
        </div>
        <div>
          <label class="label">Lugar</label>
          <input v-model="eventForm.location" class="input" placeholder="Ej. Auditorio principal" />
        </div>
        <div class="sm:col-span-2">
          <label class="label">Dirigido a</label>
          <input v-model="eventForm.audience" class="input" placeholder="Ej. Acudientes de 10°A" />
        </div>
        <div class="sm:col-span-2">
          <label class="label">Descripción</label>
          <textarea v-model="eventForm.description" class="textarea" rows="3" placeholder="Describe el objetivo del evento..." />
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="createOpen = false">Cancelar</BaseButton>
        <BaseButton icon="add" @click="createEvent">Crear evento</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
