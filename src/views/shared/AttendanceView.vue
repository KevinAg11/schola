<script setup lang="ts">
import { computed, ref } from 'vue'
import { portalStudentName, role as accountRole } from '@/stores/account'
import { useDemoStore } from '@/stores/demo'
import { formatDateMonth } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const isAdmin = computed(() => accountRole.value === 'admin')
const isTeacher = computed(() => accountRole.value === 'teacher')
const isPortal = computed(() => accountRole.value === 'student' || accountRole.value === 'guardian')
const studentLabel = computed(() => portalStudentName.value)

const pageTitle = computed(() => (isPortal.value ? `Asistencia de ${studentLabel.value}` : isAdmin.value ? 'Control de asistencia' : 'Registrar asistencia'))
const pageSubtitle = computed(() => {
  if (isPortal.value) return 'Consulta el historial de asistencia registrado por la institución.'
  if (isAdmin.value) return 'Supervisa la asistencia de los cursos registrada por los docentes.'
  return 'Registra la asistencia diaria de tus estudiantes.'
})

const weekdayLabels = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const currentMonth = ref(new Date())
const monthLabel = computed(() => formatDateMonth(currentMonth.value))

const calendarCells = computed(() => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()
  const firstWeekday = new Date(year, month, 1).getDay()
  const offset = (firstWeekday + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: Array<{ day: number | null; weekend?: boolean }> = []
  for (let index = 0; index < offset; index++) cells.push({ day: null })
  for (let day = 1; day <= daysInMonth; day++) {
    const weekday = new Date(year, month, day).getDay()
    cells.push({ day, weekend: weekday === 0 || weekday === 6 })
  }
  return cells
})

function changeMonth(delta: number) {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() + delta, 1)
}

function notConnected(message: string) {
  showToast('Módulo sin conexión', message, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader :title="pageTitle" :subtitle="pageSubtitle" :eyebrow="formatDateMonth(new Date())">
      <template #actions>
        <BaseButton v-if="isAdmin || isTeacher" variant="outline" icon="download" @click="notConnected('La exportación de asistencia aún no está conectada.')">Exportar reporte</BaseButton>
        <BaseButton v-if="isTeacher" icon="save" @click="notConnected('El registro de asistencia aún no está conectado.')">Guardar asistencia</BaseButton>
        <BaseButton v-if="isPortal" icon="note_add" @click="notConnected('El envío de justificaciones aún no está conectado.')">Justificar ausencia</BaseButton>
      </template>
    </PageHeader>

    <template v-if="!isPortal">
      <div class="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Asistencia</span><AppIcon name="verified" :size="17" class="text-outline" /></div>
          <p class="mt-4 text-[26px] font-bold text-on-surface">—</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">Sin registrar</p>
        </BaseCard>
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Presentes</span><AppIcon name="check_circle" :size="17" class="text-outline" /></div>
          <p class="mt-4 text-[26px] font-bold text-on-surface">—</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">Sin registrar</p>
        </BaseCard>
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Ausentes</span><AppIcon name="cancel" :size="17" class="text-outline" /></div>
          <p class="mt-4 text-[26px] font-bold text-on-surface">—</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">Sin registrar</p>
        </BaseCard>
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Retardos</span><AppIcon name="schedule" :size="17" class="text-outline" /></div>
          <p class="mt-4 text-[26px] font-bold text-on-surface">—</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">Sin registrar</p>
        </BaseCard>
      </div>

      <BaseCard class="mt-5" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Lista de asistencia</p>
            <p class="mt-1 text-xs text-on-surface-variant">Registros del día por curso.</p>
          </div>
          <AppIcon name="fact_check" :size="18" class="text-outline" />
        </div>
        <div class="mt-4">
          <EmptyState
            icon="fact_check"
            title="Sin registros de asistencia"
            description="Cuando los docentes registren la asistencia del día, aparecerá aquí."
          />
        </div>
      </BaseCard>
    </template>

    <template v-else>
      <div class="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Asistencia</span><AppIcon name="verified" :size="17" class="text-outline" /></div>
          <p class="mt-4 text-[26px] font-bold text-on-surface">—</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">Sin registrar</p>
        </BaseCard>
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Presentes</span><AppIcon name="check_circle" :size="17" class="text-outline" /></div>
          <p class="mt-4 text-[26px] font-bold text-on-surface">—</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">Sin registrar</p>
        </BaseCard>
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Retardos</span><AppIcon name="schedule" :size="17" class="text-outline" /></div>
          <p class="mt-4 text-[26px] font-bold text-on-surface">—</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">Sin registrar</p>
        </BaseCard>
        <BaseCard>
          <div class="flex items-center justify-between"><span class="text-[10.5px] text-on-surface-variant">Justificados</span><AppIcon name="verified_user" :size="17" class="text-outline" /></div>
          <p class="mt-4 text-[26px] font-bold text-on-surface">—</p>
          <p class="mt-1 text-[9.5px] text-on-surface-variant">Sin registrar</p>
        </BaseCard>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <BaseCard class="xl:col-span-7" padding="lg">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-[15px] font-semibold text-on-surface">Calendario de asistencia</p>
              <p class="mt-1 text-xs capitalize text-on-surface-variant">{{ monthLabel }}</p>
            </div>
            <div class="flex items-center gap-1">
              <button class="flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/60 text-on-surface-variant transition hover:bg-surface-low" aria-label="Mes anterior" @click="changeMonth(-1)"><AppIcon name="chevron_left" :size="17" /></button>
              <button class="flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/60 text-on-surface-variant transition hover:bg-surface-low" aria-label="Mes siguiente" @click="changeMonth(1)"><AppIcon name="chevron_right" :size="17" /></button>
            </div>
          </div>

          <div class="mt-5 grid grid-cols-7 gap-1.5">
            <div v-for="day in weekdayLabels" :key="day" class="pb-1 text-center text-[9px] font-bold uppercase tracking-[0.06em] text-outline">{{ day }}</div>
            <div v-for="(cell, index) in calendarCells" :key="index" class="min-h-[48px] sm:min-h-[56px]">
              <div
                v-if="cell.day"
                class="flex h-full flex-col rounded-xl border p-1.5 transition sm:p-2"
                :class="cell.weekend ? 'border-outline-variant/40 bg-surface-low/40' : 'border-outline-variant/40'"
              >
                <span class="text-[10px] font-semibold text-on-surface-variant">{{ cell.day }}</span>
              </div>
            </div>
          </div>

          <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-outline-variant/40 pt-4 text-[9.5px] text-on-surface-variant">
            <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-success" /> Presente</span>
            <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-error" /> Ausente</span>
            <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-warning" /> Retardo</span>
            <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-secondary" /> Justificado</span>
          </div>
        </BaseCard>

        <div class="space-y-5 xl:col-span-5">
          <BaseCard padding="lg">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-[15px] font-semibold text-on-surface">Resumen del periodo</p>
                <p class="mt-1 text-xs text-on-surface-variant">Asistencia de {{ studentLabel }}</p>
              </div>
              <span class="text-[10.5px] text-outline">Sin datos</span>
            </div>
            <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-8 text-center">
              <p class="text-[11px] font-semibold text-on-surface">Sin información registrada</p>
              <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">El resumen aparecerá cuando existan registros de asistencia.</p>
            </div>
          </BaseCard>

          <BaseCard padding="none">
            <div class="flex items-center justify-between gap-3 px-5 pt-5">
              <div>
                <p class="text-[15px] font-semibold text-on-surface">Últimos registros</p>
                <p class="mt-1 text-xs text-on-surface-variant">Movimientos recientes</p>
              </div>
              <AppIcon name="history" :size="18" class="text-outline" />
            </div>
            <EmptyState
              icon="history"
              title="Sin registros"
              description="Aún no hay movimientos de asistencia para este estudiante."
            />
          </BaseCard>
        </div>
      </div>
    </template>
  </div>
</template>
