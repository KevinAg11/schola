<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { Course } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { courses as seedCourses } from '@/mocks/data'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import CourseCard from '@/components/domain/CourseCard.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import Avatar from '@/components/ui/Avatar.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const { showToast } = useDemoStore()
const courses = ref<Course[]>(seedCourses.map((course) => ({ ...course })))
const search = ref('')
const gradeFilter = ref('Todos')
const createOpen = ref(false)
const detailOpen = ref(false)
const selected = ref<Course | null>(null)

const grades = computed(() => ['Todos', ...Array.from(new Set(courses.value.map((course) => course.grade)))])
const filtered = computed(() =>
  courses.value.filter((course) => {
    const query = search.value.trim().toLowerCase()
    const matchesSearch = !query || `${course.grade}${course.section} ${course.director}`.toLowerCase().includes(query)
    const matchesGrade = gradeFilter.value === 'Todos' || course.grade === gradeFilter.value
    return matchesSearch && matchesGrade
  }),
)

const form = reactive({
  grade: '10°',
  section: 'C',
  director: '',
  students: 0,
})

function openDetail(course: Course) {
  selected.value = course
  detailOpen.value = true
}

function createCourse() {
  if (!form.director.trim()) {
    showToast('Falta el director de grupo', 'Asigna un docente responsable para crear el curso.', 'warning')
    return
  }
  const course: Course = {
    id: `CRS-${form.grade.replace('°', '')}${form.section}`,
    grade: form.grade,
    section: form.section,
    director: form.director.trim(),
    students: Number(form.students) || 0,
    subjects: 8,
    average: 0,
    attendance: 100,
    progress: 0,
    nextClass: 'Por programar',
    schedule: 'Lun – Vie · Jornada mañana',
    accent: '#3755c3',
  }
  courses.value.unshift(course)
  createOpen.value = false
  form.director = ''
  form.students = 0
  showToast('Curso creado', `El curso ${course.grade}${course.section} se agregó a la maqueta.`, 'success')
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
        <BaseButton variant="outline" icon="download" @click="showToast('Exportar cursos', 'La exportación estará disponible en la versión final.', 'info')">Exportar</BaseButton>
        <BaseButton icon="add" @click="createOpen = true">Nuevo curso</BaseButton>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Cursos activos" value="24" icon="school" tone="primary" trend="+2" trend-label="este año" />
      <StatCard label="Estudiantes matriculados" value="842" icon="groups" tone="success" trend="+7.9%" trend-label="vs. 2025" />
      <StatCard label="Docentes directores" value="48" icon="co_present" tone="secondary" trend="3" trend-label="nuevos" />
      <StatCard label="Promedio institucional" value="4.2" icon="grade" tone="warning" trend="+0.2" trend-label="último corte" />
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
          <BaseButton variant="outline" icon="tune" square aria-label="Filtros" @click="showToast('Filtros avanzados', 'Jornada, sede y estado estarán disponibles pronto.', 'info')" />
        </div>
      </div>
    </BaseCard>

    <div v-if="filtered.length" class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <CourseCard v-for="course in filtered" :key="course.id" :course="course">
        <template #actions>
          <div class="flex w-full items-center justify-between gap-2">
            <span class="flex items-center gap-1 text-[10px] text-on-surface-variant">
              <AppIcon name="schedule" :size="14" class="text-outline" />
              {{ course.nextClass }}
            </span>
            <button class="inline-flex items-center gap-1 text-[10.5px] font-semibold text-primary hover:underline" @click="openDetail(course)">
              Ver detalle
              <AppIcon name="arrow_forward" :size="13" />
            </button>
          </div>
        </template>
      </CourseCard>
    </div>
    <BaseCard v-else class="mt-4">
      <EmptyState icon="school" title="No encontramos cursos" description="Ajusta los filtros o crea un nuevo curso para comenzar.">
        <BaseButton icon="add" @click="createOpen = true">Nuevo curso</BaseButton>
      </EmptyState>
    </BaseCard>

    <BaseModal v-model="detailOpen" :title="selected ? `Curso ${selected.grade}${selected.section}` : 'Detalle del curso'" description="Información general y accesos rápidos del grupo." size="md">
      <div v-if="selected" class="space-y-4">
        <div class="flex items-center gap-3 rounded-2xl bg-surface-low/70 p-4">
          <div class="flex h-12 w-12 items-center justify-center rounded-xl text-white" :style="{ background: selected.accent }">
            <AppIcon name="school" :size="24" />
          </div>
          <div class="flex-1">
            <p class="text-[14px] font-semibold text-on-surface">{{ selected.grade }}{{ selected.section }}</p>
            <p class="text-[10.5px] text-on-surface-variant">{{ selected.schedule }}</p>
          </div>
          <BaseBadge tone="success" dot>Activo</BaseBadge>
        </div>
        <div class="flex items-center gap-2">
          <Avatar :name="selected.director" :size="34" />
          <div><p class="text-[11px] font-semibold">{{ selected.director }}</p><p class="text-[9.5px] text-on-surface-variant">Director de grupo</p></div>
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div class="rounded-xl bg-surface-low p-3 text-center"><p class="text-[9px] text-on-surface-variant">Estudiantes</p><p class="mt-1 text-lg font-bold">{{ selected.students }}</p></div>
          <div class="rounded-xl bg-success-soft p-3 text-center"><p class="text-[9px] text-on-surface-variant">Promedio</p><p class="mt-1 text-lg font-bold text-success">{{ selected.average.toFixed(1) }}</p></div>
          <div class="rounded-xl bg-primary-soft p-3 text-center"><p class="text-[9px] text-on-surface-variant">Asistencia</p><p class="mt-1 text-lg font-bold text-primary">{{ selected.attendance }}%</p></div>
        </div>
        <div class="rounded-xl border border-outline-variant/50 p-3">
          <p class="text-[10px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">Avance del periodo</p>
          <div class="mt-2 flex items-center gap-3">
            <div class="h-2 flex-1 overflow-hidden rounded-full bg-surface-container"><div class="h-full rounded-full bg-primary" :style="{ width: `${selected.progress}%` }" /></div>
            <span class="text-[11px] font-bold text-primary">{{ selected.progress }}%</span>
          </div>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="detailOpen = false">Cerrar</BaseButton>
        <BaseButton variant="outline" icon="fact_check" to="/admin/asistencia">Asistencia</BaseButton>
        <BaseButton icon="grade" to="/admin/calificaciones">Calificaciones</BaseButton>
      </template>
    </BaseModal>

    <BaseModal v-model="createOpen" title="Crear nuevo curso" description="Define el grado, la sección y el docente responsable." size="md">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="label">Grado</label>
          <select v-model="form.grade" class="select"><option>6°</option><option>7°</option><option>8°</option><option>9°</option><option>10°</option><option>11°</option></select>
        </div>
        <div>
          <label class="label">Sección</label>
          <select v-model="form.section" class="select"><option>A</option><option>B</option><option>C</option></select>
        </div>
        <div class="col-span-2">
          <label class="label">Director de grupo</label>
          <input v-model="form.director" class="input" placeholder="Nombre del docente" />
        </div>
        <div class="col-span-2">
          <label class="label">Cantidad inicial de estudiantes</label>
          <input v-model.number="form.students" type="number" min="0" class="input" placeholder="0" />
        </div>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="createOpen = false">Cancelar</BaseButton>
        <BaseButton icon="add" @click="createCourse">Crear curso</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
