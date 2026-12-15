<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  ApiError, getApplicantFile, getMedicalRecord, getParentEnrollment,
  declareMarriageNotApplicable, getMarriageDeclaration,
  updateApplicantFile, updateMedicalRecord, updateMyData, updateParentEnrollment,
  type ApplicantFile, type MedicalData, type ParentEnrollmentData,
} from '@/lib/api'
import { account, loadAccount, memberName, role } from '@/stores/account'
import { session } from '@/stores/session'
import PageHeader from '@/components/ui/PageHeader.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

type Field = { key: string; column: string; label: string; kind?: 'date' | 'number' | 'flag'; max?: number }
const applicantFields: Field[] = [
  { key: 'nombre', column: 'per_nombre', label: 'Nombre', max: 150 },
  { key: 'primer_apellido', column: 'per_primerapellido', label: 'Primer apellido', max: 130 },
  { key: 'segundo_nombre', column: 'per_segundonombre', label: 'Segundo nombre', max: 120 },
  { key: 'segundo_apellido', column: 'per_segundoapellido', label: 'Segundo apellido', max: 130 },
  { key: 'fecha_nacimiento', column: 'per_fechanacimiento', label: 'Fecha de nacimiento', kind: 'date' },
  { key: 'nacionalidad', column: 'per_nacionalidad', label: 'Nacionalidad (código)', max: 1 },
  { key: 'otra_nacionalidad', column: 'per_otranacionalidad', label: 'Otra nacionalidad', max: 150 },
  { key: 'genero', column: 'per_genero', label: 'Género (código)', max: 1 },
  { key: 'municipio_nacimiento', column: 'per_municipionacimiento', label: 'Municipio de nacimiento (código)', kind: 'number' },
  { key: 'direccion', column: 'dba_direccion', label: 'Dirección', max: 200 },
  { key: 'municipio_residencia', column: 'dba_municipioresidencia', label: 'Municipio de residencia (código)', kind: 'number' },
  { key: 'telefono', column: 'dba_telefono', label: 'Teléfono', max: 80 },
  { key: 'vive_con', column: 'din_vivecon', label: 'Vive con', max: 150 },
  { key: 'grado_ingresar', column: 'din_gradoingresar', label: 'Grado solicitado (no asignado)', max: 180 },
  { key: 'grado_actual', column: 'din_gradoactual', label: 'Grado actual', max: 180 },
  { key: 'estudia_en', column: 'din_estudiaen', label: 'Institución anterior', max: 180 },
  { key: 'motivo_retiro', column: 'din_motivoretiro', label: 'Motivo de retiro', max: 180 },
  { key: 'estudios_anteriores', column: 'din_estudiosanteriores', label: 'Estudios anteriores', kind: 'flag' },
  { key: 'tiene_familiar', column: 'din_tienefamiliar', label: 'Tiene familiar en colegio', kind: 'flag' },
  { key: 'parentesco', column: 'din_parentesco', label: 'Parentesco (código)', kind: 'number' },
]
const parentFields: Field[] = [
  { key: 'vive', column: 'dpa_vive', label: 'Vive', kind: 'flag' },
  { key: 'cargo', column: 'dpa_cargo', label: 'Cargo', max: 150 },
  { key: 'empresa', column: 'dpa_empresa', label: 'Empresa', max: 150 },
  { key: 'direccion_oficina', column: 'dpa_direccionoficina', label: 'Dirección de oficina', max: 150 },
  { key: 'telefono_oficina', column: 'dpa_telefonooficina', label: 'Teléfono de oficina', max: 150 },
  { key: 'nivel_educativo', column: 'dpa_niveleducativo', label: 'Nivel educativo', max: 150 },
]
const studentFields: Field[] = [
  { key: 'direccion', column: 'dba_direccion', label: 'Dirección', max: 200 },
  { key: 'telefono', column: 'dba_telefono', label: 'Teléfono', max: 80 },
  { key: 'ocupacion', column: 'dba_ocupacion', label: 'Ocupación', max: 150 },
  { key: 'fecha_nacimiento', column: 'per_fechanacimiento', label: 'Fecha de nacimiento', kind: 'date' },
]
const medicalFields: Field[] = [
  { key: 'medicamentos', column: 'fme_medicamentos', label: 'Alergias a medicamentos' },
  { key: 'picadura_insectos', column: 'fme_picadurainsectos', label: 'Picaduras de insectos' },
  { key: 'alimentos', column: 'fme_alimentos', label: 'Alergias a alimentos' },
  { key: 'otros', column: 'fme_otros', label: 'Otras alergias' },
  { key: 'antecedentes_vacunas', column: 'fme_antecedentesvacunas', label: 'Antecedentes de vacunas' },
  { key: 'antecedentes_quirurgicos', column: 'fme_antecedentesquirurjicos', label: 'Antecedentes quirúrgicos' },
  { key: 'antecedentes_traumaticos', column: 'fme_antecedentestraumaticos', label: 'Antecedentes traumáticos' },
  { key: 'tratamientos_especiales', column: 'fme_tartamientosespeciales', label: 'Tratamientos especiales' },
  { key: 'recomendaciones_especiales', column: 'fme_recomendacionesespeciales', label: 'Recomendaciones especiales' },
  { key: 'toma_medicamento', column: 'fme_tomamedicamento', label: 'Toma medicamento', kind: 'flag' },
  { key: 'nombre_medicamento', column: 'fme_nombremedicamento', label: 'Nombre de medicamento' },
  { key: 'casos_medicamento', column: 'fme_encualescasos', label: 'En qué casos' },
  { key: 'dosis', column: 'fme_dosis', label: 'Dosis' },
  { key: 'fecha_valoracion_auditiva', column: 'fme_fechavaloracionauditiva', label: 'Fecha valoración auditiva', kind: 'date' },
  { key: 'observacion_auditiva', column: 'fme_observacionvaloracionauditiva', label: 'Observación auditiva' },
  { key: 'fecha_valoracion_visual', column: 'fme_fechavaloracionvisual', label: 'Fecha valoración visual', kind: 'date' },
  { key: 'observacion_visual', column: 'fme_observacionvaloracionvisual', label: 'Observación visual' },
  { key: 'utiliza_anteojos', column: 'fme_utilizaanteojos', label: 'Utiliza anteojos', kind: 'flag' },
  { key: 'otros_visual', column: 'fme_otrosvaloracionvisual', label: 'Otros datos visuales' },
  { key: 'nombre_clinica', column: 'fme_nombreclinica', label: 'Clínica' },
  { key: 'nombre_medico', column: 'fme_nombremedico', label: 'Médico' },
  { key: 'telefono_medico', column: 'fme_telefonomedico', label: 'Teléfono médico', max: 25 },
  { key: 'celular_medico', column: 'fme_celularmedico', label: 'Celular médico', max: 25 },
]

const students = computed(() => account.family.filter(member => member.relacion === 'estudiante'))
const selected = ref('')
const marriageStudent = ref('')
const marriageDeclared = ref(false)
const marriageYear = ref<number | null>(null)
const parent = ref<ParentEnrollmentData | null>(null)
const file = ref<ApplicantFile | null>(null)
const medical = ref<MedicalData>(null)
const values = reactive<Record<string, string>>({})
const initial = reactive<Record<string, string>>({})
const loading = ref(false)
const saving = ref('')
const error = ref('')
const notice = ref('')
let generation = 0
const canEditApplicant = computed(() => file.value?.edicion_habilitada === true)
const canEditMedical = computed(() => file.value?.vigencia_abierta === true && file.value?.estado?.eni_estado === 2)
const principalStudents = computed(() => students.value.filter(member => member.principal))

async function loadMarriage(id: string) {
  marriageDeclared.value = false
  marriageYear.value = null
  if (!id) return
  try {
    const data = await getMarriageDeclaration(id)
    if (marriageStudent.value !== id) return
    marriageDeclared.value = data.matrimonio_aplica === false
    marriageYear.value = data.vigencia
  } catch (cause) { error.value = errorMessage(cause) }
}

async function declareMarriage() {
  if (!marriageStudent.value || marriageDeclared.value || saving.value) return
  if (!window.confirm('¿Confirmas que los datos de matrimonio no aplican a este aspirante en la vigencia abierta?')) return
  saving.value = 'matrimonio'
  try {
    await declareMarriageNotApplicable(marriageStudent.value)
    await loadMarriage(marriageStudent.value)
    notice.value = 'Declaración registrada; no aprueba ninguna etapa.'
  } catch (cause) { error.value = errorMessage(cause) }
  finally { saving.value = '' }
}

function hydrate(fields: Field[], source: Record<string, unknown> | null | undefined, prefix: string) {
  for (const field of fields) {
    const value = source?.[field.column]
    const text = value == null ? '' : String(value).slice(0, field.kind === 'date' ? 10 : undefined)
    values[`${prefix}.${field.key}`] = text
    initial[`${prefix}.${field.key}`] = text
  }
}

function changes(fields: Field[], prefix: string): Record<string, string | number | null> {
  const patch: Record<string, string | number | null> = {}
  for (const field of fields) {
    const key = `${prefix}.${field.key}`
    if (values[key] === initial[key]) continue
    const text = (values[key] ?? '').trim()
    patch[field.key] = text === '' ? null : field.kind === 'number' || field.kind === 'flag' ? Number(text) : text
  }
  return patch
}

function errorMessage(cause: unknown): string {
  if (cause instanceof ApiError) {
    if (cause.status === 404) return 'Este formulario aún no está habilitado en el servidor (alias sin registrar).'
    if (cause.status === 403) return 'No tienes permiso para consultar o cambiar estos datos.'
    if (cause.status === 409) return 'La etapa actual no permite guardar estos datos.'
    if (cause.status === 419) return 'La sesión expiró. Recarga la página.'
    if (cause.status === 422) return Object.values(cause.errors ?? {}).flat().join(' ') || cause.message
    return cause.message
  }
  return 'No fue posible cargar o guardar la información.'
}

async function loadStudent(id: string) {
  const current = ++generation
  file.value = null
  medical.value = null
  if (!id) return
  loading.value = true
  error.value = ''
  try {
    const result = await getApplicantFile(id)
    if (current !== generation) return
    file.value = result
    hydrate(applicantFields.slice(0, 9), result.persona as unknown as Record<string, unknown>, 'aspirante')
    hydrate(applicantFields.slice(9, 12), result.datos_basicos as unknown as Record<string, unknown>, 'aspirante')
    hydrate(applicantFields.slice(12), result.inscripcion, 'aspirante')
    if (!result.vigencia_abierta) return
    const record = await getMedicalRecord(id)
    if (current !== generation) return
    medical.value = record
    hydrate(medicalFields, record, 'medica')
  } catch (cause) {
    if (current === generation) error.value = errorMessage(cause)
  } finally {
    if (current === generation) loading.value = false
  }
}

async function save(section: 'estudiante' | 'padre' | 'aspirante' | 'medica') {
  const fields = section === 'estudiante' ? studentFields : section === 'padre' ? parentFields : section === 'aspirante' ? applicantFields : medicalFields
  const patch = changes(fields, section)
  if (!Object.keys(patch).length) { notice.value = 'No hay cambios para guardar.'; return }
  saving.value = section
  error.value = ''
  notice.value = ''
  try {
    if (section === 'estudiante') {
      await updateMyData(patch)
      await loadAccount(true)
      hydrate(studentFields.slice(0, 3), account.data?.datos_basicos as unknown as Record<string, unknown>, 'estudiante')
      hydrate(studentFields.slice(3), account.data?.persona as unknown as Record<string, unknown>, 'estudiante')
    } else if (section === 'padre') {
      await updateParentEnrollment(patch)
      parent.value = await getParentEnrollment()
      hydrate(parentFields, parent.value as unknown as Record<string, unknown>, 'padre')
    } else if (section === 'aspirante') {
      await updateApplicantFile(selected.value, patch)
      await loadStudent(selected.value)
    } else {
      await updateMedicalRecord(selected.value, patch)
      await loadStudent(selected.value)
    }
    notice.value = 'Cambios guardados. Este guardado no aprueba ni finaliza la etapa.'
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    saving.value = ''
  }
}

onMounted(async () => {
  await loadAccount()
  if (role.value === 'student') {
    hydrate(studentFields.slice(0, 3), account.data?.datos_basicos as unknown as Record<string, unknown>, 'estudiante')
    hydrate(studentFields.slice(3), account.data?.persona as unknown as Record<string, unknown>, 'estudiante')
  }
  if (session.identity?.tipos.includes(4)) {
    try {
      parent.value = await getParentEnrollment()
      hydrate(parentFields, parent.value as unknown as Record<string, unknown>, 'padre')
    } catch (cause) { error.value = errorMessage(cause) }
  }
  selected.value = principalStudents.value[0]?.persona_id ?? ''
  marriageStudent.value = students.value[0]?.persona_id ?? ''
})
watch(selected, id => { notice.value = ''; void loadStudent(id) })
watch(marriageStudent, id => { void loadMarriage(id) })
</script>

<template>
  <div class="page-container space-y-5">
    <PageHeader title="Proceso de inscripción" subtitle="Completa los formularios disponibles; el colegio valida cada etapa." />
    <p v-if="error" role="alert" class="rounded-xl bg-error-soft p-3 text-sm text-error">{{ error }}</p>
    <p v-if="notice" role="status" class="rounded-xl bg-info-soft p-3 text-sm">{{ notice }}</p>

    <BaseCard v-if="role === 'student'">
      <h2 class="mb-2 text-base font-semibold">Mis datos personales</h2>
      <p class="mb-4 text-sm text-on-surface-variant">Completa tus datos propios. La edición del expediente y de la ficha médica corresponde al acudiente principal.</p>
      <form class="space-y-4" @submit.prevent="save('estudiante')">
        <div class="grid gap-4 sm:grid-cols-2">
          <div v-for="field in studentFields" :key="field.key">
            <label class="label" :for="`estudiante-${field.key}`">{{ field.label }}</label>
            <input :id="`estudiante-${field.key}`" v-model="values[`estudiante.${field.key}`]" class="input" :type="field.kind === 'date' ? 'date' : 'text'" :maxlength="field.max" />
          </div>
        </div>
        <BaseButton type="submit" :loading="saving === 'estudiante'">Guardar mis datos</BaseButton>
      </form>
    </BaseCard>

    <BaseCard v-if="session.identity?.tipos.includes(4) && students.length">
      <h2 class="mb-2 text-base font-semibold">Datos de matrimonio</h2>
      <p class="mb-3 text-xs text-on-surface-variant">El padre o madre vinculado puede declarar que no aplican. No es una aprobación escolar.</p>
      <label class="label" for="marriage-student">Aspirante</label>
      <select id="marriage-student" v-model="marriageStudent" class="select mb-3">
        <option v-for="student in students" :key="student.persona_id" :value="student.persona_id">{{ memberName(student) }}</option>
      </select>
      <p v-if="marriageDeclared" class="mb-3 text-sm">No aplica · vigencia {{ marriageYear }}</p>
      <BaseButton v-else :disabled="marriageYear === null" :loading="saving === 'matrimonio'" @click="declareMarriage">
        Confirmar que matrimonio no aplica
      </BaseButton>
      <p v-if="marriageYear === null" class="mt-2 text-xs">No hay vigencia abierta para esta declaración.</p>
    </BaseCard>

    <BaseCard v-if="session.identity?.tipos.includes(4)">
      <h2 class="mb-2 text-base font-semibold">Mis datos como padre o madre</h2>
      <p class="mb-4 text-xs text-on-surface-variant">Cada padre o madre completa únicamente su información propia.</p>
      <form class="space-y-4" @submit.prevent="save('padre')">
        <div class="grid gap-4 sm:grid-cols-2">
          <div v-for="field in parentFields" :key="field.key">
            <label class="label" :for="`padre-${field.key}`">{{ field.label }}</label>
            <select v-if="field.kind === 'flag'" :id="`padre-${field.key}`" v-model="values[`padre.${field.key}`]" class="select">
              <option value="">Sin informar</option><option value="1">Sí</option><option value="0">No</option>
            </select>
            <input v-else :id="`padre-${field.key}`" v-model="values[`padre.${field.key}`]" class="input" :maxlength="field.max" />
          </div>
        </div>
        <BaseButton type="submit" :loading="saving === 'padre'">Guardar mis datos</BaseButton>
      </form>
    </BaseCard>

    <BaseCard v-if="role === 'guardian'">
      <h2 class="mb-2 text-base font-semibold">Expediente de aspirante</h2>
      <p v-if="!principalStudents.length" class="text-sm text-on-surface-variant">Solo el acudiente principal puede completar los datos de un aspirante vinculado.</p>
      <template v-else>
        <label class="label" for="student-select">Aspirante vinculado</label>
        <select id="student-select" v-model="selected" class="select mb-4">
          <option v-for="student in principalStudents" :key="student.persona_id" :value="student.persona_id">{{ memberName(student) }}</option>
        </select>
        <p v-if="loading" role="status">Cargando expediente…</p>
        <template v-if="file && !loading">
          <p class="mb-3 text-sm">Vigencia {{ file.vigencia }} · Diagnóstico registrado: {{ file.diagnostico_registrado ? 'Sí' : 'No' }}. Su existencia no implica aprobación.</p>
          <p class="mb-3 text-xs text-on-surface-variant">Faltantes preliminares: {{ file.faltantes_inscripcion_preliminares.length ? file.faltantes_inscripcion_preliminares.join(', ') : 'ninguno detectado (aún no valida el proceso completo)' }}.</p>
          <form class="space-y-4" @submit.prevent="save('aspirante')">
            <div class="grid gap-4 sm:grid-cols-2">
              <div v-for="field in applicantFields" :key="field.key">
                <label class="label" :for="`aspirante-${field.key}`">{{ field.label }}</label>
                <select v-if="field.kind === 'flag'" :id="`aspirante-${field.key}`" v-model="values[`aspirante.${field.key}`]" class="select" :disabled="!canEditApplicant">
                  <option value="">Sin informar</option><option value="1">Sí</option><option value="0">No</option>
                </select>
                <input v-else :id="`aspirante-${field.key}`" v-model="values[`aspirante.${field.key}`]" class="input" :type="field.kind === 'date' ? 'date' : field.kind === 'number' ? 'number' : 'text'" :maxlength="field.max" :disabled="!canEditApplicant" />
              </div>
            </div>
            <BaseButton type="submit" :loading="saving === 'aspirante'" :disabled="!canEditApplicant">Guardar expediente parcial</BaseButton>
          </form>
          <section class="mt-6 border-t border-outline-variant pt-5">
            <h3 class="mb-2 font-semibold">Ficha médica</h3>
            <p class="mb-4 text-xs text-on-surface-variant">Datos sensibles; solo el acudiente principal puede verlos. La edición requiere etapa de matrícula habilitada por el colegio.</p>
            <form class="space-y-4" @submit.prevent="save('medica')">
              <div class="grid gap-4 sm:grid-cols-2">
                <div v-for="field in medicalFields" :key="field.key">
                  <label class="label" :for="`medica-${field.key}`">{{ field.label }}</label>
                  <select v-if="field.kind === 'flag'" :id="`medica-${field.key}`" v-model="values[`medica.${field.key}`]" class="select" :disabled="!canEditMedical">
                    <option value="">Sin informar</option><option value="1">Sí</option><option value="0">No</option>
                  </select>
                  <input v-else :id="`medica-${field.key}`" v-model="values[`medica.${field.key}`]" class="input" :type="field.kind === 'date' ? 'date' : 'text'" :maxlength="field.max ?? (field.key.includes('medico') && field.key.includes('telefono') ? 25 : 20000)" :disabled="!canEditMedical" />
                </div>
              </div>
              <BaseButton type="submit" :loading="saving === 'medica'" :disabled="!canEditMedical">Guardar ficha parcial</BaseButton>
            </form>
          </section>
        </template>
      </template>
    </BaseCard>
  </div>
</template>
