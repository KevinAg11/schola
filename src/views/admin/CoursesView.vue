<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDemoStore } from '@/stores/demo'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()
const search = ref('')

const gradeFilter = ref('Todos')
const grades = ['Todos', '6°', '7°', '8°', '9°', '10°', '11°']

function notConnected(message: string) {
  showToast('Módulo sin conexión', message, 'info')
}
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Cursos y secciones"
      subtitle="Organiza los grupos, asigna directores y haz seguimiento al avance académico."
      eyebrow="Gestión académica"
    >
      <template #actions>
        <BaseButton variant="outline" icon="download" @click="notConnected('La exportación de cursos aún no está conectada.')">Exportar</BaseButton>
        <BaseButton icon="add" @click="notConnected('La creación de cursos aún no está conectada.')">Nuevo curso</BaseButton>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Cursos activos" value="—" icon="school" tone="primary" trend="Sin registrar" trend-label="cursos" trend-direction="neutral" />
      <StatCard label="Estudiantes matriculados" value="—" icon="groups" tone="success" trend="Sin registrar" trend-label="estudiantes" trend-direction="neutral" />
      <StatCard label="Docentes directores" value="—" icon="co_present" tone="secondary" trend="Sin registrar" trend-label="docentes" trend-direction="neutral" />
      <StatCard label="Promedio institucional" value="—" icon="grade" tone="warning" trend="Sin registrar" trend-label="escala 1.0 – 5.0" trend-direction="neutral" />
    </div>

    <BaseCard class="mt-5" padding="sm">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div class="relative flex-1">
          <AppIcon name="search" :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
          <input v-model="search" type="search" class="input h-10 pl-10" placeholder="Buscar por curso o director..." />
        </div>
        <div class="flex gap-2">
          <select v-model="gradeFilter" class="select h-10 min-w-[140px] text-xs">
            <option v-for="grade in grades" :key="grade" :value="grade">{{ grade === 'Todos' ? 'Todos los grados' : grade }}</option>
          </select>
          <BaseButton variant="outline" icon="tune" square aria-label="Filtros" @click="notConnected('Los filtros avanzados aún no están conectados.')" />
        </div>
      </div>
    </BaseCard>

    <BaseCard class="mt-4">
      <EmptyState icon="school" title="Sin cursos registrados" description="Aún no hay cursos creados. Cuando la institución los registre aparecerán aquí.">
        <BaseButton icon="add" @click="notConnected('La creación de cursos aún no está conectada.')">Nuevo curso</BaseButton>
      </EmptyState>
    </BaseCard>
  </div>
</template>
