<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ApiError, changeEnrollmentCalendar, getEnrollmentReview, listEnrollmentCalendars, listEnrollments, registerEnrollment, reviewEnrollment, type EnrollmentCalendar, type EnrollmentListItem, type EnrollmentReview, type EnrollmentReviewAction, type EnrollmentStage } from '@/lib/api'
import { pendingEnrollment } from '@/lib/enrollmentRequirements'
import { documentLabel, documentShort, documentTypes } from '@/lib/documents'
import { useDemoStore } from '@/stores/demo'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const route = useRoute()
const router = useRouter()
const { showToast } = useDemoStore()

const search = ref('')
const stage = ref<EnrollmentStage | ''>('')
const selectedYear = ref('')
const section = computed(() => {
  const value = route.params.seccion
  return value === 'inscripcion' || value === 'prematricula' || value === 'matricula' ? value : null
})
const sectionTitle = computed(() => ({
  inscripcion: 'Inscripción',
  prematricula: 'Prematrícula',
  matricula: 'Matrícula',
}[section.value ?? 'inscripcion']))
const page = ref(1)
const items = ref<EnrollmentListItem[]>([])
const total = ref(0)
const totalPages = ref(1)
const year = ref<number | null>(null)
const yearOpen = ref(false)
const loading = ref(false)
const listError = ref('')
const calendars = ref<EnrollmentCalendar[]>([])
const newYear = ref('')
const calendarBusy = ref(false)
const calendarError = ref('')
let sequence = 0
let debounce: ReturnType<typeof setTimeout> | undefined
let pendingList: AbortController | undefined

const modalOpen = ref(false)
const registering = ref(false)
const registrationError = ref('')

const detailOpen = ref(false)
const selectedStudent = ref<EnrollmentListItem | null>(null)
const review = ref<EnrollmentReview | null>(null)
const reviewError = ref('')
const reviewBusy = ref(false)
const reviewAction = ref<EnrollmentReviewAction>('validar_inscripcion')
const reviewReason = ref('')
const reviewGroup = ref('')

const form = reactive({
  studentName: '',
  studentLastName: '',
  studentSecondLastName: '',
  studentDocumentType: null as number | null,
  studentDocument: '',
  guardianRelation: 1 as 1 | 2,
  guardianName: '',
  guardianLastName: '',
  guardianSecondLastName: '',
  guardianDocumentType: null as number | null,
  guardianDocument: '',
  guardianEmail: '',
  secondParent: false,
  secondParentName: '',
  secondParentLastName: '',
  secondParentDocumentType: null as number | null,
  secondParentDocument: '',
  secondParentEmail: '',
})

function fullName(student: EnrollmentListItem): string {
  return [student.per_nombre, student.per_segundonombre, student.per_primerapellido, student.per_segundoapellido].filter(Boolean).join(' ')
}

const stageLabels: Record<EnrollmentStage, string> = {
  registro_inicial: 'Registro inicial',
  inscrito: 'Inscrito',
  prematriculado: 'Prematriculado',
  matriculado: 'Matriculado',
  por_verificar: 'Estado por verificar',
}

const trafficLabels: Record<EnrollmentListItem['semaforo'], string> = {
  rojo: 'Sin iniciar',
  amarillo: 'En progreso',
  verde: 'Formulario finalizado',
  por_verificar: 'Por verificar',
}

function trafficLabel(student: EnrollmentListItem): string {
  return student.etapa === 'matriculado' && student.semaforo === 'verde'
    ? 'Matriculado'
    : trafficLabels[student.semaforo]
}

async function loadList() {
  const current = ++sequence
  pendingList?.abort()
  const controller = new AbortController()
  pendingList = controller
  loading.value = true
  listError.value = ''
  if (search.value.trim().length === 1) {
    pendingList = undefined
    loading.value = false
    items.value = []
    total.value = 0
    listError.value = 'Escribe al menos dos caracteres para buscar.'
    return
  }
  try {
    const result = await listEnrollments(
      {
        page: page.value,
        estado: section.value ? undefined : stage.value || undefined,
        seccion: section.value ?? undefined,
        vigencia: selectedYear.value ? Number(selectedYear.value) : undefined,
        q: search.value.trim() || undefined,
      },
      controller.signal,
    )
    if (current !== sequence) return
    items.value = result.data
    total.value = result.total
    totalPages.value = result.last_page
    year.value = result.vigencia
    yearOpen.value = result.vigencia_abierta
  } catch (error) {
    if (current !== sequence) return
    items.value = []
    total.value = 0
    yearOpen.value = false
    listError.value = errorText(error)
  } finally {
    if (pendingList === controller) pendingList = undefined
    if (current === sequence) loading.value = false
  }
}

async function loadCalendars() {
  try {
    calendars.value = (await listEnrollmentCalendars()).vigencias
  } catch (error) {
    calendarError.value = errorText(error)
  }
}

async function changeCalendar(accion: 'abrir' | 'cerrar', vigencia: number) {
  if (calendarBusy.value) return
  const message = accion === 'abrir'
    ? `¿Autorizar la apertura de la vigencia ${vigencia}?`
    : `¿Cerrar la vigencia ${vigencia}? Se bloquearán los guardados anuales.`
  if (!window.confirm(message)) return
  calendarBusy.value = true
  calendarError.value = ''
  try {
    await changeEnrollmentCalendar(vigencia, accion)
    newYear.value = ''
    await Promise.all([loadCalendars(), loadList()])
    showToast('Vigencia actualizada', `Vigencia ${vigencia} ${accion === 'abrir' ? 'abierta' : 'cerrada'}.`, 'success')
  } catch (error) {
    calendarError.value = errorText(error)
  } finally {
    calendarBusy.value = false
  }
}

function openCalendar() {
  const value = Number(newYear.value)
  if (!Number.isInteger(value) || value < 2000 || value > 9999) {
    calendarError.value = 'Indica una vigencia de cuatro dígitos.'
    return
  }
  void changeCalendar('abrir', value)
}

watch([search, stage, selectedYear, section], () => {
  page.value = 1
  clearTimeout(debounce)
  debounce = setTimeout(() => { debounce = undefined; void loadList() }, 300)
})
watch([selectedYear, section], () => {
  detailOpen.value = false
  selectedStudent.value = null
  review.value = null
})
watch(page, () => { if (!debounce) void loadList() })
onUnmounted(() => { clearTimeout(debounce); pendingList?.abort(); sequence++ })

function refreshList() {
  clearTimeout(debounce)
  debounce = undefined
  void loadList()
}

function openCreate() {
  registrationError.value = ''
  modalOpen.value = true
}

function resetForm() {
  Object.assign(form, {
    studentName: '',
    studentLastName: '',
    studentSecondLastName: '',
    studentDocumentType: null,
    studentDocument: '',
    guardianRelation: 1,
    guardianName: '',
    guardianLastName: '',
    guardianSecondLastName: '',
    guardianDocumentType: null,
    guardianDocument: '',
    guardianEmail: '',
    secondParent: false,
    secondParentName: '',
    secondParentLastName: '',
    secondParentDocumentType: null,
    secondParentDocument: '',
    secondParentEmail: '',
  })
}

function errorText(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 419) return 'La sesión expiró. Recarga la página e inténtalo de nuevo.'
    if (error.status === 401) return 'Inicia sesión como administrador para inscribir estudiantes.'
    if (error.status === 403) return 'Tu cuenta no tiene permiso para inscribir estudiantes.'
    if (error.status === 429) return 'Demasiados intentos. Espera un momento antes de reintentar.'
    if (error.status === 0) return 'No se pudo conectar con el servidor.'
    if (error.status === 422) {
      const details = Object.values(error.errors ?? {}).flat()
      return details.length
        ? details.join(' ')
        : 'Revisa los datos: puede que el documento ya exista o el acudiente no sea válido.'
    }
    return error.message
  }
  return 'No fue posible completar la inscripción.'
}

async function submitEnrollment() {
  if (registering.value) return
  registrationError.value = ''

  const studentName = form.studentName.trim()
  const studentLastName = form.studentLastName.trim()
  const studentDocument = form.studentDocument.trim()
  const guardianName = form.guardianName.trim()
  const guardianLastName = form.guardianLastName.trim()
  const guardianDocument = form.guardianDocument.trim()
  const guardianEmail = form.guardianEmail.trim()

  if (!studentName || !studentLastName || !studentDocument || form.studentDocumentType === null) {
    registrationError.value = 'Completa los datos del estudiante, incluido el tipo y número de documento.'
    return
  }
  if (!guardianName || !guardianLastName || !guardianDocument || form.guardianDocumentType === null) {
    registrationError.value = 'Completa los datos del acudiente, incluido el tipo y número de documento.'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guardianEmail)) {
    registrationError.value = 'Ingresa un correo válido para el acudiente; allí llegará el código de acceso.'
    return
  }
  if (form.secondParent && (!form.secondParentName.trim() || !form.secondParentLastName.trim()
    || !form.secondParentDocument.trim() || form.secondParentDocumentType === null
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.secondParentEmail.trim()))) {
    registrationError.value = 'Completa nombre, apellido, documento y correo válido del segundo padre o madre.'
    return
  }

  registering.value = true
  try {
    const studentSecondLastName = form.studentSecondLastName.trim()
    const guardianSecondLastName = form.guardianSecondLastName.trim()

    const result = await registerEnrollment({
      estudiante: {
        nombre: studentName,
        primer_apellido: studentLastName,
        ...(studentSecondLastName ? { segundo_apellido: studentSecondLastName } : {}),
        tipo_documento: form.studentDocumentType,
        documento: studentDocument,
      },
       padres: [
         {
          tipo: form.guardianRelation,
          principal: true,
          nombre: guardianName,
          primer_apellido: guardianLastName,
          ...(guardianSecondLastName ? { segundo_apellido: guardianSecondLastName } : {}),
          tipo_documento: form.guardianDocumentType,
          documento: guardianDocument,
          correo: guardianEmail,
         },
         ...(form.secondParent ? [{
           tipo: (form.guardianRelation === 1 ? 2 : 1) as 1 | 2,
           principal: false,
           nombre: form.secondParentName.trim(),
           primer_apellido: form.secondParentLastName.trim(),
           tipo_documento: form.secondParentDocumentType as number,
           documento: form.secondParentDocument.trim(),
           correo: form.secondParentEmail.trim(),
         }] : []),
      ],
    })

    modalOpen.value = false
    const refreshScheduled = search.value !== '' || page.value !== 1
    search.value = ''
    page.value = 1
    resetForm()
    if (!refreshScheduled) await loadList()
    showToast(
      'Registro inicial creado',
      `${studentName} ${studentLastName} tiene el ID ${result.estudiante_id}; aún no está inscrito.`,
      'success',
    )
  } catch (error) {
    registrationError.value = errorText(error)
  } finally {
    registering.value = false
  }
}

function openDetail(student: EnrollmentListItem) {
  selectedStudent.value = student
  review.value = null
  reviewError.value = ''
  reviewReason.value = ''
  reviewGroup.value = ''
  reviewAction.value = student.etapa === 'prematriculado' ? 'validar_prematricula' : 'validar_inscripcion'
  detailOpen.value = true
  if (yearOpen.value) void loadReview(student.per_codigo)
}

async function loadReview(id: string) {
  try {
    const result = await getEnrollmentReview(id)
    if (selectedStudent.value?.per_codigo === id) review.value = result
  } catch (error) {
    if (selectedStudent.value?.per_codigo === id) reviewError.value = errorText(error)
  }
}

async function submitReview() {
  if (!selectedStudent.value || !review.value || reviewBusy.value) return
  const student = selectedStudent.value
  const action = reviewAction.value
  const group = review.value.grupos.find(item => item.gru_codigo === reviewGroup.value)
  if (action.startsWith('rechazar_') && !reviewReason.value.trim()) {
    reviewError.value = 'Indica un motivo para el rechazo.'
    return
  }
  if (action === 'asignar_grupo' && !group) {
    reviewError.value = 'Selecciona un grupo activo.'
    return
  }
  if (!window.confirm(`¿Confirmas ${action.replaceAll('_', ' ')} para ${fullName(student)}?`)) return
  reviewBusy.value = true
  reviewError.value = ''
  try {
    await reviewEnrollment({
      estudiante_id: student.per_codigo,
      accion: action,
      ...(action.startsWith('rechazar_') ? { motivo: reviewReason.value.trim() } : {}),
      ...(group && action === 'asignar_grupo' ? { grupo_id: group.gru_codigo, grado_id: group.gru_grado } : {}),
    })
    reviewReason.value = ''
    await Promise.all([loadReview(student.per_codigo), loadList()])
    if (action === 'asignar_grupo' && group && selectedStudent.value?.per_codigo === student.per_codigo) {
      selectedStudent.value = { ...student, etapa: 'matriculado', grupo_id: group.gru_codigo }
    }
    showToast('Decisión registrada', 'La operación quedó registrada en la trazabilidad.', 'success')
  } catch (error) {
    reviewError.value = errorText(error)
  } finally { reviewBusy.value = false }
}

function openFromQuery() {
  if (route.query.nuevo === '1') {
    openCreate()
    router.replace({ query: {} })
  }
}

onMounted(() => { openFromQuery(); void loadList(); void loadCalendars() })
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      :title="section ? sectionTitle : 'Estudiantes'"
      :subtitle="section ? 'Seguimiento de formularios y revisión escolar por vigencia.' : 'Consulta registros y etapas reales de la vigencia institucional.'"
      eyebrow="Gestión académica"
    >
      <template #actions>
        <BaseButton v-if="!section || section === 'inscripcion'" icon="person_add" @click="openCreate">Crear registro inicial</BaseButton>
      </template>
    </PageHeader>

    <div class="mt-5 flex items-start gap-2 rounded-xl bg-info-soft/60 p-3 text-[11px] leading-5 text-on-surface-variant">
      <AppIcon name="info" :size="16" class="mt-0.5 shrink-0 text-info" />
      <p>
        Vigencia {{ year ?? 'no disponible' }}. Rojo: sin iniciar; amarillo: en progreso; verde: formulario finalizado.
        El semáforo no equivale a aprobación escolar. «Matriculado» requiere estado final y grupo activo; consulta la revisión para ver decisiones.
      </p>
    </div>

    <BaseCard v-if="!section" class="mt-5">
      <h2 class="text-sm font-semibold">Apertura de vigencia · solo Administrador</h2>
      <p class="mt-1 text-xs text-on-surface-variant">La apertura es una decisión explícita; no se realiza automáticamente.</p>
      <p v-if="calendarError" role="alert" class="mt-2 text-sm text-error">{{ calendarError }}</p>
      <div class="mt-3 flex flex-wrap items-center gap-3">
        <label for="new-calendar" class="text-xs">Nueva vigencia</label>
        <input id="new-calendar" v-model="newYear" type="number" min="2000" max="9999" class="input w-32" placeholder="Año" />
        <BaseButton :disabled="calendarBusy || calendars.some(item => item.ama_estado === 1)" @click="openCalendar">Abrir vigencia</BaseButton>
        <template v-for="calendar in calendars" :key="calendar.ama_vigencia">
          <span v-if="calendar.ama_estado === 1" class="text-xs">
            Abierta: {{ calendar.ama_vigencia }}
            <button type="button" class="ml-2 underline" :disabled="calendarBusy" @click="changeCalendar('cerrar', calendar.ama_vigencia)">Cerrar</button>
          </span>
        </template>
      </div>
    </BaseCard>

    <BaseCard class="mt-5" padding="none">
      <div class="border-b border-outline-variant/50 p-4 sm:p-5">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select v-model="selectedYear" class="select sm:w-40" aria-label="Seleccionar vigencia">
            <option value="">Vigencia más reciente</option>
            <option v-for="calendar in calendars" :key="calendar.ama_vigencia" :value="String(calendar.ama_vigencia)">
              {{ calendar.ama_vigencia }}{{ calendar.ama_estado === 1 ? ' · abierta' : '' }}
            </option>
          </select>
          <div class="relative min-w-0 flex-1">
            <AppIcon name="search" :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
            <input
               v-model="search"
               type="search"
               class="input h-10 pl-10"
               maxlength="80"
              placeholder="Buscar por estudiante o documento..."
              aria-label="Buscar estudiantes"
            />
          </div>
           <select v-if="!section" v-model="stage" class="select sm:w-52" aria-label="Filtrar por etapa">
             <option value="">Todas las etapas</option>
             <option v-for="(label, key) in stageLabels" :key="key" :value="key">{{ label }}</option>
           </select>
           <BaseButton variant="outline" icon="refresh" @click="refreshList">Actualizar</BaseButton>
        </div>
      </div>

      <p v-if="listError" role="alert" class="p-4 text-sm text-error">{{ listError }}</p>
      <p v-else-if="loading" role="status" class="p-4 text-sm text-on-surface-variant">Cargando registros…</p>
      <div v-else-if="items.length" class="overflow-x-auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>Estudiante</th>
              <th>Documento</th>
              <th class="hidden md:table-cell">Vigencia</th>
               <th class="hidden sm:table-cell">Etapa</th>
               <th>Avance</th>
              <th class="text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="student in items" :key="student.per_codigo">
              <td>
                <button type="button" class="group flex items-center gap-2.5 text-left" @click="openDetail(student)">
                  <Avatar :name="fullName(student)" :size="36" />
                  <div class="min-w-0">
                    <p class="truncate text-[12.5px] font-semibold text-on-surface transition group-hover:text-primary">
                      {{ fullName(student) }}
                    </p>
                    <p class="mt-0.5 text-[10px] text-on-surface-variant">ID {{ student.per_codigo }}</p>
                  </div>
                </button>
              </td>
              <td>
                <span class="inline-flex rounded-lg bg-surface-low px-2 py-1 text-[11px] font-semibold text-on-surface">
                  {{ documentShort(student.per_tipoidentificacion) }} {{ student.per_identificacion ?? '—' }}
                </span>
              </td>
              <td class="hidden md:table-cell">{{ year }}</td>
               <td class="hidden sm:table-cell">{{ stageLabels[student.etapa] }}</td>
               <td>
                 <span class="inline-flex items-center gap-1.5 text-[11px] font-medium" :aria-label="`Avance: ${trafficLabel(student)}`">
                   <span class="h-2.5 w-2.5 shrink-0 rounded-full" :class="{
                     'bg-error': student.semaforo === 'rojo',
                     'bg-warning': student.semaforo === 'amarillo',
                     'bg-success': student.semaforo === 'verde',
                     'bg-outline': student.semaforo === 'por_verificar',
                   }" aria-hidden="true" />
                   {{ trafficLabel(student) }}
                 </span>
               </td>
              <td>
                <div class="flex items-center justify-end">
                  <button
                    type="button"
                    class="flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-low hover:text-primary"
                    aria-label="Ver detalle de la inscripción"
                    @click="openDetail(student)"
                  >
                    <AppIcon name="visibility" :size="17" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <EmptyState
        v-else-if="!loading && !listError"
        icon="group_add"
        title="Sin registros para este filtro"
         description="Prueba otra vigencia o búsqueda; solo se muestran registros disponibles en el servidor."
      >
         <BaseButton v-if="!section || section === 'inscripcion'" icon="person_add" @click="openCreate">Crear registro inicial</BaseButton>
      </EmptyState>

      <div
        v-if="total > 0 && !listError"
        class="flex flex-col gap-3 border-t border-outline-variant/50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <p class="text-[10.5px] text-on-surface-variant">
          Mostrando
           <span class="font-semibold text-on-surface">{{ (page - 1) * 25 + 1 }}–{{ Math.min(page * 25, total) }}</span>
           de <span class="font-semibold text-on-surface">{{ total }}</span> registros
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

    <BaseModal
      v-model="modalOpen"
      title="Crear registro inicial"
      description="Crea las personas y vínculos; la inscripción se completa posteriormente."
      size="xl"
      :close-on-backdrop="!registering"
    >
      <p v-if="registrationError" role="alert" class="mb-4 rounded-xl bg-error-soft p-3 text-xs text-error">
        {{ registrationError }}
      </p>

      <form id="enrollment-form" class="space-y-6" @submit.prevent="submitEnrollment">
        <section>
          <div class="mb-3 flex items-center gap-2">
            <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <AppIcon name="school" :size="18" />
            </span>
            <div>
              <h3 class="text-sm font-semibold text-on-surface">Datos del estudiante</h3>
              <p class="text-[10.5px] text-on-surface-variant">Su código de acceso llegará al correo del acudiente.</p>
            </div>
          </div>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="label" for="student-name">Nombres *</label>
              <input id="student-name" v-model="form.studentName" class="input" maxlength="150" required autocomplete="off" />
            </div>
            <div>
              <label class="label" for="student-lastname">Primer apellido *</label>
              <input id="student-lastname" v-model="form.studentLastName" class="input" maxlength="130" required autocomplete="off" />
            </div>
            <div>
              <label class="label" for="student-second-lastname">Segundo apellido</label>
              <input id="student-second-lastname" v-model="form.studentSecondLastName" class="input" maxlength="130" autocomplete="off" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="label" for="student-doc-type">Tipo de documento *</label>
                <select id="student-doc-type" v-model.number="form.studentDocumentType" class="select" required>
                  <option :value="null" disabled>Selecciona</option>
                  <option v-for="type in documentTypes" :key="type.code" :value="type.code">
                    {{ type.short }} · {{ type.label }}
                  </option>
                </select>
              </div>
              <div>
                <label class="label" for="student-document">Número *</label>
                <input id="student-document" v-model="form.studentDocument" class="input" maxlength="30" required autocomplete="off" />
              </div>
            </div>
          </div>
        </section>

        <section class="border-t border-outline-variant/50 pt-5">
          <div class="mb-3 flex items-center gap-2">
            <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary-soft text-secondary">
              <AppIcon name="family_restroom" :size="18" />
            </span>
            <div>
              <h3 class="text-sm font-semibold text-on-surface">Acudiente principal</h3>
              <p class="text-[10.5px] text-on-surface-variant">Recibirá los códigos de acceso del estudiante y los propios.</p>
            </div>
          </div>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="label" for="guardian-relation">Parentesco *</label>
              <select id="guardian-relation" v-model.number="form.guardianRelation" class="select" required>
                <option :value="1">Padre</option>
                <option :value="2">Madre</option>
              </select>
            </div>
            <div>
              <label class="label" for="guardian-name">Nombres *</label>
              <input id="guardian-name" v-model="form.guardianName" class="input" maxlength="150" required autocomplete="off" />
            </div>
            <div>
              <label class="label" for="guardian-lastname">Primer apellido *</label>
              <input id="guardian-lastname" v-model="form.guardianLastName" class="input" maxlength="130" required autocomplete="off" />
            </div>
            <div>
              <label class="label" for="guardian-second-lastname">Segundo apellido</label>
              <input id="guardian-second-lastname" v-model="form.guardianSecondLastName" class="input" maxlength="130" autocomplete="off" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="label" for="guardian-doc-type">Tipo de documento *</label>
                <select id="guardian-doc-type" v-model.number="form.guardianDocumentType" class="select" required>
                  <option :value="null" disabled>Selecciona</option>
                  <option v-for="type in documentTypes" :key="type.code" :value="type.code">
                    {{ type.short }} · {{ type.label }}
                  </option>
                </select>
              </div>
              <div>
                <label class="label" for="guardian-document">Número *</label>
                <input id="guardian-document" v-model="form.guardianDocument" class="input" maxlength="30" required autocomplete="off" />
              </div>
            </div>
            <div>
              <label class="label" for="guardian-email">Correo electrónico *</label>
              <input id="guardian-email" v-model="form.guardianEmail" type="email" class="input" maxlength="180" required autocomplete="email" />
            </div>
          </div>
        </section>
        <section class="border-t border-outline-variant/50 pt-5">
          <label class="flex items-center gap-2 text-sm font-semibold">
            <input v-model="form.secondParent" type="checkbox" /> Agregar segundo padre o madre
          </label>
          <p class="mb-3 text-xs text-on-surface-variant">Opcional. Sus datos de inscripción los completa desde su propia cuenta.</p>
          <div v-if="form.secondParent" class="grid gap-4 sm:grid-cols-2">
            <div><label class="label" for="second-name">Nombres *</label><input id="second-name" v-model="form.secondParentName" class="input" maxlength="150" required /></div>
            <div><label class="label" for="second-lastname">Primer apellido *</label><input id="second-lastname" v-model="form.secondParentLastName" class="input" maxlength="130" required /></div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="label" for="second-doc-type">Tipo de documento *</label>
                <select id="second-doc-type" v-model.number="form.secondParentDocumentType" class="select" required>
                  <option :value="null" disabled>Selecciona</option>
                  <option v-for="type in documentTypes" :key="type.code" :value="type.code">{{ type.short }}</option>
                </select>
              </div>
              <div><label class="label" for="second-document">Número *</label><input id="second-document" v-model="form.secondParentDocument" class="input" maxlength="30" required /></div>
            </div>
            <div><label class="label" for="second-email">Correo electrónico *</label><input id="second-email" v-model="form.secondParentEmail" type="email" class="input" maxlength="180" required /></div>
          </div>
        </section>
      </form>

      <template #footer>
        <BaseButton variant="ghost" :disabled="registering" @click="modalOpen = false">Cancelar</BaseButton>
        <BaseButton type="submit" form="enrollment-form" icon="check" :loading="registering">
          {{ registering ? 'Guardando...' : 'Crear registro inicial' }}
        </BaseButton>
      </template>
    </BaseModal>

    <BaseModal
      v-model="detailOpen"
      title="Detalle del registro"
      description="Estado consultado en la vigencia del servidor."
      size="lg"
    >
      <div v-if="selectedStudent" class="space-y-5">
        <div class="flex items-center gap-3">
          <Avatar :name="fullName(selectedStudent)" :size="52" />
          <div class="min-w-0">
            <p class="text-base font-semibold text-on-surface">{{ fullName(selectedStudent) }}</p>
            <p class="text-[11px] text-on-surface-variant">
              {{ documentLabel(selectedStudent.per_tipoidentificacion) }} {{ selectedStudent.per_identificacion }}
            </p>
          </div>
          <span class="ml-auto text-xs font-semibold text-primary">{{ stageLabels[selectedStudent.etapa] }}</span>
        </div>

        <dl class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="rounded-xl bg-surface-low/60 p-3">
            <dt class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">ID de persona</dt>
            <dd class="mt-1 break-all text-[12px] font-medium text-on-surface">{{ selectedStudent.per_codigo }}</dd>
          </div>
          <div class="rounded-xl bg-surface-low/60 p-3">
            <dt class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">Vigencia</dt>
            <dd class="mt-1 text-[12px] font-medium text-on-surface">{{ year }}</dd>
          </div>
           <div class="rounded-xl bg-surface-low/60 p-3">
             <dt class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">Etapa</dt>
             <dd class="mt-1 text-[12px] font-medium text-on-surface">{{ stageLabels[selectedStudent.etapa] }}</dd>
           </div>
           <div class="rounded-xl bg-surface-low/60 p-3">
             <dt class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">Avance del formulario</dt>
             <dd class="mt-1 text-[12px] font-medium text-on-surface">{{ trafficLabel(selectedStudent) }}</dd>
           </div>
          <div class="rounded-xl bg-surface-low/60 p-3">
            <dt class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">Grupo asignado</dt>
            <dd class="mt-1 text-[12px] font-medium text-on-surface">{{ selectedStudent.grupo_id ?? 'Sin asignar' }}</dd>
          </div>
        </dl>

        <section class="rounded-xl bg-surface-low/60 p-4">
          <h3 class="mb-2 text-sm font-semibold">Revisión escolar · Administrador</h3>
          <p v-if="reviewError" role="alert" class="mb-2 text-xs text-error">{{ reviewError }}</p>
          <template v-if="review">
            <p class="mb-2 text-xs">Inscripción: {{ review.inscripcion ?? 'Sin decisión' }} · Prematrícula: {{ review.prematricula ?? 'Sin decisión' }}</p>
             <div v-if="review.estado?.eni_estado === 1" class="mb-3 rounded-xl border border-outline-variant/50 p-3 text-xs">
               <p class="font-semibold">Datos pendientes de verificar</p>
               <p class="mb-2 text-on-surface-variant">Esta lista es preliminar; no equivale a una aprobación.</p>
               <ul v-if="review.faltantes_inscripcion_preliminares.length" class="list-inside list-disc space-y-1">
                 <li v-for="(item, index) in pendingEnrollment(review.faltantes_inscripcion_preliminares)" :key="index">
                   {{ item.section }}: {{ item.label }}
                 </li>
               </ul>
               <p v-else>No se detectaron faltantes preliminares.</p>
             </div>
            <template v-if="review.estado?.eni_estadoproceso === 1 && [1, 2].includes(review.estado?.eni_estado ?? 0)">
              <label class="label" for="review-action">Decisión</label>
              <select id="review-action" v-model="reviewAction" class="select mb-2">
                <template v-if="review.estado?.eni_estado === 1">
                  <option value="validar_inscripcion">Validar inscripción</option>
                  <option value="rechazar_inscripcion">Rechazar inscripción</option>
                </template>
                <template v-else>
                  <option value="validar_prematricula">Validar prematrícula</option>
                  <option value="rechazar_prematricula">Rechazar prematrícula</option>
                  <option value="asignar_grupo">Asignar grado y grupo · matricular</option>
                </template>
              </select>
              <template v-if="reviewAction.startsWith('rechazar_')">
                <label class="label" for="review-reason">Motivo del rechazo</label>
                <textarea id="review-reason" v-model="reviewReason" class="input mb-2" maxlength="1000" />
              </template>
              <template v-if="reviewAction === 'asignar_grupo'">
                <label class="label" for="review-group">Grado y grupo activos</label>
                <select id="review-group" v-model="reviewGroup" class="select mb-2">
                  <option value="">Seleccionar grupo</option>
                  <option v-for="group in review.grupos" :key="group.gru_codigo" :value="group.gru_codigo">
                    Grado {{ group.gru_grado }} · {{ group.gru_nombre }}
                  </option>
                </select>
              </template>
              <BaseButton :disabled="reviewBusy" :loading="reviewBusy" @click="submitReview">Registrar decisión</BaseButton>
            </template>
            <p v-else class="text-xs text-on-surface-variant">Solo se revisan etapas finalizadas por la familia.</p>
          </template>
           <p v-else-if="!yearOpen" class="text-xs text-on-surface-variant">La revisión administrativa solo está disponible para la vigencia abierta.</p>
           <p v-else-if="!reviewError" class="text-xs">Cargando revisión…</p>
        </section>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="detailOpen = false">Cerrar</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
