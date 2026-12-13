<script setup lang="ts">
import { computed } from 'vue'
import { role as accountRole } from '@/stores/account'
import { useDemoStore } from '@/stores/demo'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const isAdmin = computed(() => accountRole.value === 'admin')
const isTeacher = computed(() => accountRole.value === 'teacher')
const isPortal = computed(() => accountRole.value === 'student' || accountRole.value === 'guardian')

const pageTitle = computed(() => (isTeacher.value ? 'Calificaciones' : isPortal.value ? 'Calificaciones' : 'Gestión de calificaciones'))
const pageSubtitle = computed(() => {
  if (isTeacher.value) return 'Registra y actualiza las notas de tus cursos con la escala colombiana de 1.0 a 5.0.'
  if (isPortal.value) return 'Consulta el detalle de las notas por asignatura y el avance del periodo académico.'
  return 'Supervisa el desempeño académico por curso, asignatura y periodo.'
})
const pageEyebrow = computed(() => (isPortal.value ? 'Escala 1.0 – 5.0' : 'Escala 1.0 – 5.0'))

function notConnected(message: string) {
  showToast('Módulo sin conexión', message, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader :title="pageTitle" :subtitle="pageSubtitle" :eyebrow="pageEyebrow">
      <template #actions>
        <template v-if="isTeacher">
          <BaseButton variant="outline" icon="download" @click="notConnected('La exportación de planillas aún no está conectada.')">Exportar planilla</BaseButton>
          <BaseButton icon="save" @click="notConnected('El registro de notas aún no está conectado.')">Guardar notas</BaseButton>
        </template>
        <template v-else-if="isAdmin">
          <BaseButton variant="outline" icon="download" @click="notConnected('La exportación de notas aún no está conectada.')">Exportar</BaseButton>
          <BaseButton icon="add" @click="notConnected('La creación de actividades aún no está conectada.')">Nueva actividad</BaseButton>
        </template>
        <template v-else>
          <BaseButton variant="outline" icon="print" @click="notConnected('La impresión del periodo aún no está conectada.')">Imprimir</BaseButton>
          <BaseButton icon="description" to="/portal/boletines">Ver boletín</BaseButton>
        </template>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Promedio" value="—" icon="grade" tone="primary" trend="Sin registrar" trend-label="escala 1.0 – 5.0" trend-direction="neutral" />
      <StatCard label="Aprobadas" value="—" icon="check_circle" tone="success" trend="Sin registrar" trend-label="asignaturas" trend-direction="neutral" />
      <StatCard label="En riesgo" value="—" icon="warning" tone="error" trend="Sin registrar" trend-label="asignaturas" trend-direction="neutral" />
      <StatCard label="Avance del periodo" value="—" icon="trending_up" tone="warning" trend="Sin registrar" trend-label="cortes" trend-direction="neutral" />
    </div>

    <BaseCard class="mt-5" padding="lg">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-[15px] font-semibold text-on-surface">Planilla de calificaciones</p>
          <p class="mt-1 text-xs text-on-surface-variant">Notas registradas por la institución.</p>
        </div>
        <AppIcon name="grade" :size="18" class="text-outline" />
      </div>
      <div class="mt-4">
        <EmptyState
          icon="grade"
          title="Sin calificaciones registradas"
          description="Aún no hay notas asociadas a este periodo. Cuando la institución las registre aparecerán aquí."
        />
      </div>
    </BaseCard>

    <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
      <BaseCard class="xl:col-span-7" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Promedio por curso</p>
            <p class="mt-1 text-xs text-on-surface-variant">Comparativo del periodo actual.</p>
          </div>
          <span class="text-[10.5px] text-outline">Sin datos</span>
        </div>
        <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-10 text-center">
          <p class="text-[11px] font-semibold text-on-surface">Sin información para graficar</p>
          <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">Los promedios aparecerán cuando existan notas registradas.</p>
        </div>
      </BaseCard>

      <BaseCard class="xl:col-span-5" padding="lg">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[15px] font-semibold text-on-surface">Distribución de notas</p>
            <p class="mt-1 text-xs text-on-surface-variant">Escala 1.0 – 5.0</p>
          </div>
          <span class="text-[10.5px] text-outline">Sin datos</span>
        </div>
        <div class="mt-4 rounded-xl border border-dashed border-outline-variant/70 bg-surface-low/40 px-4 py-10 text-center">
          <p class="text-[11px] font-semibold text-on-surface">Sin información para graficar</p>
          <p class="mt-1 text-[10px] leading-4 text-on-surface-variant">La distribución aparecerá cuando existan notas registradas.</p>
        </div>
      </BaseCard>
    </div>
  </div>
</template>
