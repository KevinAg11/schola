<script setup lang="ts">
import { computed } from 'vue'
import { branding, resolveLogoSrc } from '@/lib/branding'
import { account, displayName, portalStudentName, role as accountRole } from '@/stores/account'
import { useDemoStore } from '@/stores/demo'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()

const isPortal = computed(() => accountRole.value === 'student' || accountRole.value === 'guardian')
const studentLabel = computed(() => portalStudentName.value)
const documentLabel = computed(() =>
  accountRole.value === 'student'
    ? account.data?.persona?.per_identificacion ?? ''
    : account.family.find((member) => member.relacion === 'estudiante')?.documento ?? '',
)

const pageTitle = computed(() => (isPortal.value ? `Boletines de ${studentLabel.value}` : 'Boletines'))
const pageSubtitle = computed(() =>
  isPortal.value
    ? 'Consulta el boletín del periodo, revisa las observaciones y descarga el documento.'
    : 'Genera, revisa y entrega los boletines del periodo a las familias.',
)

function downloadReport(label = 'Boletín') {
  showToast('Documento no disponible', `${label} se generará cuando existan calificaciones registradas.`, 'info')
}

function printReport() {
  showToast('Documento no disponible', 'El boletín se podrá imprimir cuando existan calificaciones registradas.', 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader :title="pageTitle" :subtitle="pageSubtitle" :eyebrow="isPortal ? 'Documento académico' : 'Documentos académicos'">
      <template #actions>
        <template v-if="isPortal">
          <BaseButton variant="outline" icon="print" @click="printReport">Imprimir</BaseButton>
          <BaseButton icon="download" @click="downloadReport('El boletín')">Descargar PDF</BaseButton>
        </template>
        <template v-else>
          <BaseButton variant="outline" icon="download" @click="downloadReport('El consolidado de boletines')">Exportar lote</BaseButton>
          <BaseButton icon="print" @click="printReport">Imprimir seleccionados</BaseButton>
        </template>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Promedio del periodo" value="—" icon="grade" tone="primary" trend="Sin registrar" trend-label="escala 1.0 – 5.0" trend-direction="neutral" />
      <StatCard label="Puesto en el curso" value="—" icon="workspace_premium" tone="success" trend="Sin registrar" trend-label="estudiantes" trend-direction="neutral" />
      <StatCard label="Asistencia" value="—" icon="fact_check" tone="warning" trend="Sin registrar" trend-label="del periodo" trend-direction="neutral" />
      <StatCard label="Asignaturas aprobadas" value="—" icon="verified" tone="secondary" trend="Sin registrar" trend-label="asignaturas" trend-direction="neutral" />
    </div>

    <BaseCard class="mt-5 print-card" padding="none">
      <div class="border-b-2 border-primary px-6 py-5 sm:px-8">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl" :class="resolveLogoSrc(branding.logoUrl) ? 'bg-white border border-outline-variant/40' : 'gradient-primary text-white'">
              <img v-if="resolveLogoSrc(branding.logoUrl)" :src="resolveLogoSrc(branding.logoUrl)!" alt="Logo institucional" class="h-full w-full object-contain p-1" />
              <AppIcon v-else name="school" :size="26" filled />
            </div>
            <div>
              <p class="font-display text-[21px] font-semibold leading-none text-on-surface">Schola-Web</p>
              <p class="mt-1 text-[10px] uppercase tracking-[0.12em] text-on-surface-variant">Sistema escolar</p>
            </div>
          </div>
          <div class="sm:text-right">
            <p class="text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">Boletín académico</p>
            <p class="mt-1 text-[13px] font-semibold text-on-surface">Sin periodo registrado</p>
            <p class="text-[10px] text-on-surface-variant">Sin fecha de emisión</p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 border-b border-outline-variant/50 px-6 py-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <p class="text-[9px] font-semibold uppercase tracking-[0.08em] text-outline">Estudiante</p>
          <p class="mt-1 text-[12.5px] font-semibold text-on-surface">{{ isPortal ? studentLabel : displayName }}</p>
        </div>
        <div>
          <p class="text-[9px] font-semibold uppercase tracking-[0.08em] text-outline">Documento</p>
          <p class="mt-1 text-[12px] text-on-surface">{{ documentLabel || 'Sin registrar' }}</p>
        </div>
        <div>
          <p class="text-[9px] font-semibold uppercase tracking-[0.08em] text-outline">Curso</p>
          <p class="mt-1 text-[12px] text-on-surface">Sin registrar</p>
        </div>
        <div>
          <p class="text-[9px] font-semibold uppercase tracking-[0.08em] text-outline">Director de grupo</p>
          <p class="mt-1 text-[12px] text-on-surface">Sin registrar</p>
        </div>
      </div>

      <EmptyState
        icon="description"
        title="Sin boletín registrado"
        description="El boletín del periodo se generará cuando la institución registre las calificaciones."
      />

      <div class="flex flex-col gap-2 border-t border-outline-variant/40 bg-surface-low/40 px-6 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p class="text-[9px] text-outline">Documento informativo. Escala de valoración: 1.0 – 5.0.</p>
        <p class="text-[9px] text-outline">Schola-Web · Sistema escolar</p>
      </div>
    </BaseCard>

    <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <BaseCard v-for="period in [
        { label: 'Periodo 1', status: 'Sin datos', tone: 'neutral' },
        { label: 'Periodo 2', status: 'Sin datos', tone: 'neutral' },
        { label: 'Periodo 3', status: 'Sin datos', tone: 'neutral' },
        { label: 'Año anterior', status: 'Sin datos', tone: 'neutral' },
      ]" :key="period.label" padding="md" hover>
        <div class="flex items-center justify-between">
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-low text-on-surface-variant"><AppIcon name="description" :size="18" /></span>
          <span class="text-[10px] font-semibold text-outline">{{ period.status }}</span>
        </div>
        <p class="mt-3 text-[13px] font-semibold text-on-surface">Boletín {{ period.label }}</p>
        <button class="mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary hover:underline" @click="downloadReport(`El boletín de ${period.label}`)">
          Descargar
          <AppIcon name="download" :size="13" />
        </button>
      </BaseCard>
    </div>
  </div>
</template>
