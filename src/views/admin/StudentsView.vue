<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ApiError, registerEnrollment } from '@/lib/api'
import { documentLabel, documentShort, documentTypes } from '@/lib/documents'
import { useDemoStore } from '@/stores/demo'
import {
  addEnrolledStudent,
  enrolledStudents,
  fullName,
  type EnrolledStudent,
} from '@/stores/students'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import StatCard from '@/components/ui/StatCard.vue'
import Avatar from '@/components/ui/Avatar.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const route = useRoute()
const router = useRouter()
const { showToast } = useDemoStore()

const search = ref('')
const page = ref(1)
const pageSize = 8

const modalOpen = ref(false)
const registering = ref(false)
const registrationError = ref('')

const detailOpen = ref(false)
const selectedStudent = ref<EnrolledStudent | null>(null)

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
})

const latest = computed(() => enrolledStudents[0] ?? null)

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return enrolledStudents
  return enrolledStudents.filter((student) => {
    const haystack = [
      fullName(student),
      student.documento,
      documentLabel(student.tipoDocumento),
      documentShort(student.tipoDocumento),
      student.guardianNombre,
      student.guardianCorreo,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(query)
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const paginated = computed(() =>
  filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize),
)

watch(search, () => {
  page.value = 1
})

watch(totalPages, () => {
  if (page.value > totalPages.value) page.value = totalPages.value
})

function formatEnrolledAt(value: number, withTime = true): string {
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(value))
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
      ],
    })

    addEnrolledStudent({
      estudianteId: result.estudiante_id,
      nombre: studentName,
      primerApellido: studentLastName,
      segundoApellido: studentSecondLastName,
      tipoDocumento: form.studentDocumentType,
      documento: studentDocument,
      guardianNombre: [guardianName, guardianLastName, guardianSecondLastName]
        .filter(Boolean)
        .join(' '),
      guardianParentesco: form.guardianRelation === 1 ? 'Padre' : 'Madre',
      guardianCorreo: guardianEmail,
    })

    modalOpen.value = false
    search.value = ''
    page.value = 1
    resetForm()
    showToast(
      'Estudiante inscrito',
      `${studentName} ${studentLastName} quedó registrado con el ID ${result.estudiante_id}.`,
      'success',
    )
  } catch (error) {
    registrationError.value = errorText(error)
  } finally {
    registering.value = false
  }
}

function openDetail(student: EnrolledStudent) {
  selectedStudent.value = student
  detailOpen.value = true
}

function openFromQuery() {
  if (route.query.nuevo === '1') {
    openCreate()
    router.replace({ query: {} })
  }
}

onMounted(openFromQuery)
</script>

<template>
  <div class="page-container animate-fade-in">
    <PageHeader
      title="Estudiantes"
      subtitle="Inscribe estudiantes con su acudiente principal y consulta las altas creadas en esta sesión."
      eyebrow="Gestión académica"
    >
      <template #actions>
        <BaseButton icon="person_add" @click="openCreate">Inscribir estudiante</BaseButton>
      </template>
    </PageHeader>

    <div class="stagger grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard
        label="Inscritos en esta sesión"
        :value="String(enrolledStudents.length)"
        icon="groups"
        tone="primary"
        :hint="enrolledStudents.length ? 'Altas confirmadas por el servidor' : 'Aún sin inscripciones'"
      />
      <StatCard
        label="Última inscripción"
        :value="latest ? formatEnrolledAt(latest.createdAt, false) : '—'"
        icon="person_add"
        tone="success"
        :hint="latest ? fullName(latest) : 'Sin registros todavía'"
      />
      <StatCard
        label="Listado institucional"
        value="Pendiente"
        icon="cloud_sync"
        tone="warning"
        hint="Se habilitará con el endpoint de consulta"
      />
    </div>

    <div class="mt-5 flex items-start gap-2 rounded-xl bg-info-soft/60 p-3 text-[11px] leading-5 text-on-surface-variant">
      <AppIcon name="info" :size="16" class="mt-0.5 shrink-0 text-info" />
      <p>
        El listado muestra únicamente las inscripciones creadas en esta sesión del navegador. Los
        registros ya quedaron guardados y pueden iniciar sesión con su documento, pero el listado
        institucional completo requiere el endpoint de consulta (pendiente).
      </p>
    </div>

    <BaseCard class="mt-5" padding="none">
      <div class="border-b border-outline-variant/50 p-4 sm:p-5">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div class="relative min-w-0 flex-1">
            <AppIcon name="search" :size="18" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline" />
            <input
              v-model="search"
              type="search"
              class="input h-10 pl-10"
              placeholder="Buscar por estudiante, documento o acudiente..."
              aria-label="Buscar estudiantes"
            />
          </div>
          <BaseButton variant="outline" icon="person_add" @click="openCreate">Nueva inscripción</BaseButton>
        </div>
      </div>

      <div v-if="paginated.length" class="overflow-x-auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>Estudiante</th>
              <th>Documento</th>
              <th class="hidden md:table-cell">Acudiente</th>
              <th class="hidden lg:table-cell">Correo del acudiente</th>
              <th class="hidden sm:table-cell">Inscripción</th>
              <th class="text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="student in paginated" :key="student.estudianteId">
              <td>
                <button type="button" class="group flex items-center gap-2.5 text-left" @click="openDetail(student)">
                  <Avatar :name="fullName(student)" :size="36" />
                  <div class="min-w-0">
                    <p class="truncate text-[12.5px] font-semibold text-on-surface transition group-hover:text-primary">
                      {{ fullName(student) }}
                    </p>
                    <p class="mt-0.5 text-[10px] text-on-surface-variant">ID {{ student.estudianteId }}</p>
                  </div>
                </button>
              </td>
              <td>
                <span class="inline-flex rounded-lg bg-surface-low px-2 py-1 text-[11px] font-semibold text-on-surface">
                  {{ documentShort(student.tipoDocumento) }} {{ student.documento }}
                </span>
              </td>
              <td class="hidden md:table-cell">
                <p class="text-[11.5px] font-medium text-on-surface">{{ student.guardianNombre }}</p>
                <p class="mt-0.5 text-[9.5px] text-on-surface-variant">{{ student.guardianParentesco }}</p>
              </td>
              <td class="hidden lg:table-cell">
                <p class="text-[11px] text-on-surface-variant">{{ student.guardianCorreo }}</p>
              </td>
              <td class="hidden sm:table-cell">
                <p class="text-[11px] text-on-surface-variant">{{ formatEnrolledAt(student.createdAt) }}</p>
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
        v-else
        icon="group_add"
        title="Aún no hay estudiantes en esta sesión"
        :description="search
          ? 'No encontramos coincidencias. Prueba con otro nombre, documento o acudiente.'
          : 'Inscribe el primer estudiante con su acudiente principal para verlo aquí.'"
      >
        <BaseButton icon="person_add" @click="openCreate">Inscribir estudiante</BaseButton>
      </EmptyState>

      <div
        v-if="filtered.length"
        class="flex flex-col gap-3 border-t border-outline-variant/50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <p class="text-[10.5px] text-on-surface-variant">
          Mostrando
          <span class="font-semibold text-on-surface">{{ (page - 1) * pageSize + 1 }}–{{ Math.min(page * pageSize, filtered.length) }}</span>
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

    <BaseModal
      v-model="modalOpen"
      title="Inscribir estudiante"
      description="Crea en una sola operación el perfil del estudiante y el de su acudiente principal."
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
      </form>

      <template #footer>
        <BaseButton variant="ghost" :disabled="registering" @click="modalOpen = false">Cancelar</BaseButton>
        <BaseButton type="submit" form="enrollment-form" icon="check" :loading="registering">
          {{ registering ? 'Inscribiendo...' : 'Inscribir estudiante' }}
        </BaseButton>
      </template>
    </BaseModal>

    <BaseModal
      v-model="detailOpen"
      title="Detalle de la inscripción"
      description="Datos creados en el backend durante esta sesión."
      size="lg"
    >
      <div v-if="selectedStudent" class="space-y-5">
        <div class="flex items-center gap-3">
          <Avatar :name="fullName(selectedStudent)" :size="52" />
          <div class="min-w-0">
            <p class="text-base font-semibold text-on-surface">{{ fullName(selectedStudent) }}</p>
            <p class="text-[11px] text-on-surface-variant">
              {{ documentLabel(selectedStudent.tipoDocumento) }} {{ selectedStudent.documento }}
            </p>
          </div>
          <BaseBadge tone="success" dot class="ml-auto">Inscrito</BaseBadge>
        </div>

        <dl class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="rounded-xl bg-surface-low/60 p-3">
            <dt class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">ID de persona</dt>
            <dd class="mt-1 break-all text-[12px] font-medium text-on-surface">{{ selectedStudent.estudianteId }}</dd>
          </div>
          <div class="rounded-xl bg-surface-low/60 p-3">
            <dt class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">Inscripción</dt>
            <dd class="mt-1 text-[12px] font-medium text-on-surface">{{ formatEnrolledAt(selectedStudent.createdAt) }}</dd>
          </div>
          <div class="rounded-xl bg-surface-low/60 p-3">
            <dt class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">Acudiente principal</dt>
            <dd class="mt-1 text-[12px] font-medium text-on-surface">
              {{ selectedStudent.guardianNombre }} · {{ selectedStudent.guardianParentesco }}
            </dd>
          </div>
          <div class="rounded-xl bg-surface-low/60 p-3">
            <dt class="text-[10px] font-semibold uppercase tracking-[0.08em] text-outline">Correo del acudiente</dt>
            <dd class="mt-1 break-all text-[12px] font-medium text-on-surface">{{ selectedStudent.guardianCorreo }}</dd>
          </div>
        </dl>

        <p class="flex items-start gap-2 rounded-xl bg-info-soft/60 p-3 text-[10.5px] leading-4 text-on-surface-variant">
          <AppIcon name="mail" :size="15" class="mt-0.5 shrink-0 text-info" />
          El estudiante y el acudiente pueden iniciar sesión con su número de documento. El código de
          seis dígitos llega al correo del acudiente.
        </p>
      </div>
      <template #footer>
        <BaseButton variant="ghost" @click="detailOpen = false">Cerrar</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
