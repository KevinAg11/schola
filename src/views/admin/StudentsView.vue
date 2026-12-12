<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Student } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { gradeTone } from '@/lib/format'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { ApiError, classifyStudent, registerPerson } from '@/lib/api'
import { session } from '@/stores/session'

const route = useRoute()
const router = useRouter()
const { state, addStudent, showToast } = useDemoStore()

const search = ref('')
const gradeFilter = ref('Todos')
const statusFilter = ref('Todos')
const page = ref(1)
const pageSize = 8
const selected = ref<string[]>([])
const modalOpen = ref(false)
const registering = ref(false)
const registrationError = ref('')
const pendingPersonId = ref('')
const registeredIds = ref<string[]>([])
const realForm = reactive({
  nombre: '',
  primer_apellido: '',
  identificacion: '',
  tipo_identificacion: null as number | null,
  correo: '',
})

async function registerRealStudent() {
  if (!realForm.nombre.trim() || !realForm.primer_apellido.trim() || !realForm.identificacion.trim() ||
    !Number.isInteger(realForm.tipo_identificacion) || (realForm.tipo_identificacion ?? 0) < 1) {
    registrationError.value = 'Completa nombre, apellido, documento y un código válido de tipo de documento.'
    return
  }
  registering.value = true
  registrationError.value = ''
  try {
    if (!pendingPersonId.value) {
      const { per_codigo } = await registerPerson({
        nombre: realForm.nombre.trim(),
        primer_apellido: realForm.primer_apellido.trim(),
        identificacion: realForm.identificacion.trim(),
        tipo_identificacion: realForm.tipo_identificacion!,
        ...(realForm.correo.trim() ? { correo: realForm.correo.trim() } : {}),
      })
      pendingPersonId.value = per_codigo
    }
    await classifyStudent(pendingPersonId.value)
    registeredIds.value.unshift(pendingPersonId.value)
    showToast('Estudiante registrado', `ID ${pendingPersonId.value}. No se ha inscrito ni creado una cuenta.`, 'success')
    pendingPersonId.value = ''
    Object.assign(realForm, { nombre: '', primer_apellido: '', identificacion: '', tipo_identificacion: null, correo: '' })
  } catch (error) {
    registrationError.value = error instanceof ApiError
      ? error.status === 419 ? 'La sesión expiró. Recarga la página.'
        : error.status === 403 ? 'Tu cuenta no tiene permiso para registrar estudiantes.'
          : error.status === 422 ? Object.values(error.errors ?? {}).flat().join(' ') || 'Verifica los campos o el documento duplicado.'
            : error.status === 0 && !pendingPersonId.value
              ? 'No se confirmó el registro. Verifica si el documento ya existe antes de volver a enviarlo.'
              : error.message
      : 'No fue posible registrar el estudiante.'
  } finally {
    registering.value = false
  }
}

const grades = computed(() => ['Todos', ...Array.from(new Set(state.students.map((student) => `${student.grade}${student.section}`)))])
const statuses = ['Todos', 'Activo', 'En observación', 'Retirado']

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  return state.students.filter((student) => {
    const matchesQuery =
      !query ||
      `${student.firstName} ${student.lastName}`.toLowerCase().includes(query) ||
      student.id.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query) ||
      student.guardian.toLowerCase().includes(query)
    const matchesGrade = gradeFilter.value === 'Todos' || `${student.grade}${student.section}` === gradeFilter.value
    const matchesStatus = statusFilter.value === 'Todos' || student.status === statusFilter.value
    return matchesQuery && matchesGrade && matchesStatus
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const paginated = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const allSelected = computed(() => paginated.value.length > 0 && paginated.value.every((student) => selected.value.includes(student.id)))

watch([search, gradeFilter, statusFilter], () => {
  page.value = 1
  selected.value = []
})

watch(totalPages, () => {
  if (page.value > totalPages.value) page.value = totalPages.value
})

function toggleSelected(id: string) {
  selected.value = selected.value.includes(id)
    ? selected.value.filter((item) => item !== id)
    : [...selected.value, id]
}

function toggleAll() {
  if (allSelected.value) {
    const ids = paginated.value.map((student) => student.id)
    selected.value = selected.value.filter((id) => !ids.includes(id))
  } else {
    selected.value = Array.from(new Set([...selected.value, ...paginated.value.map((student) => student.id)]))
  }
}

const form = reactive({
  firstName: '',
  lastName: '',
  document: '',
  grade: '10°',
  section: 'A',
  guardian: '',
  guardianPhone: '',
  email: '',
})

function openCreate() {
  modalOpen.value = true
}

function resetForm() {
  Object.assign(form, {
    firstName: '',
    lastName: '',
    document: '',
    grade: '10°',
    section: 'A',
    guardian: '',
    guardianPhone: '',
    email: '',
  })
}

function createStudent() {
  if (!form.firstName.trim() || !form.lastName.trim() || !form.guardian.trim()) {
    showToast('Datos incompletos', 'Completa nombres, apellidos y acudiente para continuar.', 'warning')
    return
  }

  const student: Student = {
    id: `STU-${1000 + state.students.length + 1}`,
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    grade: form.grade,
    section: form.section,
    guardian: form.guardian.trim(),
    guardianPhone: form.guardianPhone || '+57 300 000 0000',
    email: form.email || `${form.firstName.toLowerCase()}.${form.lastName.toLowerCase()}@gimnasioabc.edu.co`,
    phone: '+57 300 000 0000',
    document: form.document || 'Por registrar',
    birthDate: '2010-01-01',
    address: 'Por registrar',
    eps: 'Por registrar',
    average: 4.0,
    attendance: 100,
    status: 'Activo',
    risk: 'low',
    joinDate: '2026-03-18',
    observations: 'Estudiante creado en la maqueta visual.',
  }

  addStudent(student)
  modalOpen.value = false
  resetForm()
  showToast('Estudiante registrado', `${student.firstName} ${student.lastName} se agregó a la lista de demostración.`, 'success')
  router.replace({ query: {} })
}

function openFromQuery() {
  if (route.query.nuevo === '1') {
    modalOpen.value = true
    router.replace({ query: {} })
  }
}

function bulkAction(label: string) {
  showToast(label, `Acción simulada para ${selected.value.length} estudiante(s).`, 'info')
}

onMounted(openFromQuery)
</script>

<template>
  <div v-if="session.identity" class="page-container animate-fade-in">
    <PageHeader title="Registrar estudiante" subtitle="Alta básica de persona y clasificación como estudiante. La inscripción y los familiares se gestionarán en una etapa posterior." eyebrow="Administración" />
    <BaseCard class="mt-5 max-w-2xl" padding="lg">
      <p class="mb-4 text-sm text-on-surface-variant">Solo administradores. El registro no crea una cuenta ni envía códigos de acceso.</p>
      <p v-if="pendingPersonId" role="status" class="mb-4 rounded-xl bg-warning-soft p-3 text-sm">
        Persona creada con ID {{ pendingPersonId }}, pero aún no se confirmó su clasificación. Reintenta clasificarla; no vuelvas a crearla.
      </p>
      <p v-if="registrationError" role="alert" class="mb-4 rounded-xl bg-error-soft p-3 text-sm text-error">{{ registrationError }}</p>
      <form class="grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="registerRealStudent">
        <div><label for="real-name" class="label">Primer nombre *</label><input id="real-name" v-model="realForm.nombre" class="input" maxlength="150" required :disabled="!!pendingPersonId" /></div>
        <div><label for="real-lastname" class="label">Primer apellido *</label><input id="real-lastname" v-model="realForm.primer_apellido" class="input" maxlength="130" required :disabled="!!pendingPersonId" /></div>
        <div><label for="real-type" class="label">Tipo de documento (código del catálogo) *</label><input id="real-type" v-model.number="realForm.tipo_identificacion" type="number" min="1" step="1" class="input" required :disabled="!!pendingPersonId" /></div>
        <div><label for="real-document" class="label">Número de documento *</label><input id="real-document" v-model="realForm.identificacion" class="input" maxlength="30" required :disabled="!!pendingPersonId" /></div>
        <div class="sm:col-span-2"><label for="real-email" class="label">Correo (opcional; no crea acceso)</label><input id="real-email" v-model="realForm.correo" type="email" class="input" maxlength="180" :disabled="!!pendingPersonId" /></div>
        <div class="sm:col-span-2"><BaseButton type="submit" icon="person_add" :loading="registering">{{ pendingPersonId ? 'Reintentar clasificación' : 'Registrar estudiante' }}</BaseButton></div>
      </form>
    </BaseCard>
    <p v-if="registeredIds.length" class="mt-5 text-sm">Registrados en esta sesión: {{ registeredIds.join(', ') }}. El listado institucional aún no está integrado.</p>
  </div>
  <div v-else class="page-container animate-fade-in">
    <PageHeader
      title="Estudiantes"
      subtitle="Consulta, organiza y acompaña la información de los estudiantes de la institución."
      eyebrow="Gestión académica"
    >
      <template #actions>
        <BaseButton variant="outline" icon="upload_file" @click="showToast('Importar estudiantes', 'La carga masiva estará disponible en la versión final.', 'info')">
          Importar
        </BaseButton>
        <BaseButton icon="person_add" @click="openCreate">Nuevo estudiante</BaseButton>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total estudiantes" value="842" icon="groups" tone="primary" trend="+24" trend-label="este mes" />
      <StatCard label="Nuevos ingresos" value="24" icon="person_add" tone="success" trend="+8.3%" trend-label="vs. febrero" />
      <StatCard label="Promedio institucional" value="4.2" icon="grade" tone="warning" trend="+0.2" trend-label="último periodo" />
      <StatCard label="Requieren seguimiento" value="18" icon="warning" tone="error" trend="6 críticos" trend-label="" trend-direction="neutral" />
    </div>

    <BaseCard class="mt-5" padding="none">
      <div class="border-b border-outline-variant/50 p-4 sm:p-5">
        <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div class="relative min-w-0 flex-1">
            <AppIcon name="search" :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
            <input
              v-model="search"
              type="search"
              class="input h-10 pl-10"
              placeholder="Buscar por nombre, documento, correo o acudiente..."
              aria-label="Buscar estudiantes"
            />
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="relative min-w-[132px] flex-1 sm:flex-none">
              <AppIcon name="school" :size="16" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <select v-model="gradeFilter" class="select h-10 pl-9 text-xs" aria-label="Filtrar por curso">
                <option v-for="grade in grades" :key="grade" :value="grade">{{ grade === 'Todos' ? 'Todos los cursos' : grade }}</option>
              </select>
            </div>
            <div class="relative min-w-[150px] flex-1 sm:flex-none">
              <AppIcon name="filter_alt" :size="16" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <select v-model="statusFilter" class="select h-10 pl-9 text-xs" aria-label="Filtrar por estado">
                <option v-for="status in statuses" :key="status" :value="status">{{ status === 'Todos' ? 'Todos los estados' : status }}</option>
              </select>
            </div>
            <BaseButton variant="outline" icon="filter_list" square aria-label="Más filtros" @click="showToast('Filtros avanzados', 'Filtros por acudiente, riesgo y jornada estarán disponibles pronto.', 'info')" />
          </div>
        </div>

        <Transition name="page">
          <div v-if="selected.length" class="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-primary-soft/50 px-3 py-2">
            <span class="text-[11px] font-semibold text-primary">{{ selected.length }} seleccionado(s)</span>
            <div class="ml-auto flex flex-wrap gap-1.5">
              <BaseButton variant="ghost" size="sm" icon="mail" @click="bulkAction('Mensaje masivo')">Enviar mensaje</BaseButton>
              <BaseButton variant="ghost" size="sm" icon="download" @click="bulkAction('Exportar selección')">Exportar</BaseButton>
              <BaseButton variant="ghost" size="sm" @click="selected = []">Limpiar</BaseButton>
            </div>
          </div>
        </Transition>
      </div>

      <div v-if="paginated.length" class="overflow-x-auto">
        <table class="data-table">
          <thead>
            <tr>
              <th class="w-10">
                <input
                  type="checkbox"
                  class="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary/20"
                  :checked="allSelected"
                  aria-label="Seleccionar todos"
                  @change="toggleAll"
                />
              </th>
              <th>Estudiante</th>
              <th>Curso</th>
              <th class="hidden md:table-cell">Acudiente</th>
              <th>Promedio</th>
              <th class="hidden sm:table-cell">Asistencia</th>
              <th>Estado</th>
              <th class="text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="student in paginated" :key="student.id">
              <td>
                <input
                  type="checkbox"
                  class="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary/20"
                  :checked="selected.includes(student.id)"
                  :aria-label="`Seleccionar ${student.firstName} ${student.lastName}`"
                  @change="toggleSelected(student.id)"
                />
              </td>
              <td>
                <RouterLink :to="`/admin/estudiantes/${student.id}`" class="group flex items-center gap-2.5">
                  <Avatar :name="`${student.firstName} ${student.lastName}`" :size="36" />
                  <div class="min-w-0">
                    <p class="truncate text-[12.5px] font-semibold text-on-surface transition group-hover:text-primary">
                      {{ student.firstName }} {{ student.lastName }}
                    </p>
                    <p class="mt-0.5 text-[10px] text-on-surface-variant">{{ student.id }} · {{ student.email }}</p>
                  </div>
                </RouterLink>
              </td>
              <td>
                <span class="inline-flex rounded-lg bg-surface-low px-2 py-1 text-[11px] font-semibold text-on-surface">
                  {{ student.grade }}{{ student.section }}
                </span>
              </td>
              <td class="hidden md:table-cell">
                <p class="text-[11.5px] font-medium text-on-surface">{{ student.guardian }}</p>
                <p class="mt-0.5 text-[9.5px] text-on-surface-variant">{{ student.guardianPhone }}</p>
              </td>
              <td>
                <span class="text-[12.5px] font-bold" :class="gradeTone(student.average) === 'error' ? 'text-error' : gradeTone(student.average) === 'warning' ? 'text-warning' : 'text-on-surface'">
                  {{ student.average.toFixed(1) }}
                </span>
                <span class="text-[9.5px] text-outline"> / 5.0</span>
              </td>
              <td class="hidden sm:table-cell">
                <div class="flex items-center gap-2">
                  <ProgressBar :value="student.attendance" :tone="student.attendance < 85 ? 'error' : student.attendance < 92 ? 'warning' : 'success'" class="w-14" />
                  <span class="text-[11px] text-on-surface-variant">{{ student.attendance }}%</span>
                </div>
              </td>
              <td>
                <BaseBadge :tone="student.status === 'Activo' ? 'success' : 'warning'" dot>{{ student.status }}</BaseBadge>
              </td>
              <td>
                <div class="flex items-center justify-end gap-1">
                  <RouterLink
                    :to="`/admin/estudiantes/${student.id}`"
                    class="flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-low hover:text-primary"
                    aria-label="Ver perfil"
                  >
                    <AppIcon name="visibility" :size="17" />
                  </RouterLink>
                  <button
                    type="button"
                    class="flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-low hover:text-primary"
                    aria-label="Más opciones"
                    @click="showToast('Acciones del estudiante', `Opciones para ${student.firstName} ${student.lastName}.`, 'info')"
                  >
                    <AppIcon name="more_horiz" :size="18" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <EmptyState
        v-else
        icon="search_off"
        title="No encontramos estudiantes"
        description="Prueba con otro nombre, curso o estado. También puedes registrar un nuevo estudiante."
      >
        <BaseButton icon="person_add" @click="openCreate">Nuevo estudiante</BaseButton>
      </EmptyState>

      <div v-if="filtered.length" class="flex flex-col gap-3 border-t border-outline-variant/50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p class="text-[10.5px] text-on-surface-variant">
          Mostrando <span class="font-semibold text-on-surface">{{ (page - 1) * pageSize + 1 }}–{{ Math.min(page * pageSize, filtered.length) }}</span>
          de <span class="font-semibold text-on-surface">{{ filtered.length }}</span> estudiantes
        </p>
        <div class="flex items-center gap-1">
          <button
            class="flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/60 text-on-surface-variant transition hover:bg-surface-low disabled:opacity-40"
            :disabled="page === 1"
            aria-label="Página anterior"
            @click="page--"
          >
            <AppIcon name="chevron_left" :size="17" />
          </button>
          <button
            v-for="number in totalPages"
            :key="number"
            class="flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[11px] font-semibold transition"
            :class="page === number ? 'bg-primary text-white' : 'text-on-surface-variant hover:bg-surface-low'"
            @click="page = number"
          >
            {{ number }}
          </button>
          <button
            class="flex h-8 w-8 items-center justify-center rounded-lg border border-outline-variant/60 text-on-surface-variant transition hover:bg-surface-low disabled:opacity-40"
            :disabled="page === totalPages"
            aria-label="Página siguiente"
            @click="page++"
          >
            <AppIcon name="chevron_right" :size="17" />
          </button>
        </div>
      </div>
    </BaseCard>

    <BaseModal v-model="modalOpen" title="Registrar nuevo estudiante" description="Completa la información básica. Los datos solo se guardan durante esta sesión de demostración." size="lg">
      <form id="student-form" class="grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="createStudent">
        <div>
          <label class="label" for="first-name">Nombres *</label>
          <input id="first-name" v-model="form.firstName" class="input" placeholder="Ej. Camila Andrea" />
        </div>
        <div>
          <label class="label" for="last-name">Apellidos *</label>
          <input id="last-name" v-model="form.lastName" class="input" placeholder="Ej. Álvarez Rojas" />
        </div>
        <div>
          <label class="label" for="document">Documento</label>
          <input id="document" v-model="form.document" class="input" placeholder="T.I. 1.032.458.761" />
        </div>
        <div>
          <label class="label" for="email">Correo institucional</label>
          <input id="email" v-model="form.email" type="email" class="input" placeholder="estudiante@colegio.edu.co" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label" for="grade">Grado</label>
            <select id="grade" v-model="form.grade" class="select">
              <option>6°</option><option>7°</option><option>8°</option><option>9°</option><option>10°</option><option>11°</option>
            </select>
          </div>
          <div>
            <label class="label" for="section">Curso</label>
            <select id="section" v-model="form.section" class="select">
              <option>A</option><option>B</option><option>C</option>
            </select>
          </div>
        </div>
        <div>
          <label class="label" for="guardian">Acudiente *</label>
          <input id="guardian" v-model="form.guardian" class="input" placeholder="Nombre completo del acudiente" />
        </div>
        <div>
          <label class="label" for="guardian-phone">Teléfono del acudiente</label>
          <input id="guardian-phone" v-model="form.guardianPhone" class="input" placeholder="+57 310 000 0000" />
        </div>
        <div class="sm:col-span-2 flex items-start gap-2 rounded-xl bg-surface-low/70 p-3">
          <AppIcon name="info" :size="16" class="mt-0.5 text-primary" />
          <p class="text-[10.5px] leading-4 text-on-surface-variant">
            En la versión final, este formulario validaría el documento, crearía el usuario y enviaría las credenciales al acudiente.
          </p>
        </div>
      </form>
      <template #footer>
        <BaseButton variant="ghost" @click="modalOpen = false">Cancelar</BaseButton>
        <BaseButton type="submit" form="student-form" icon="person_add">Registrar estudiante</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
