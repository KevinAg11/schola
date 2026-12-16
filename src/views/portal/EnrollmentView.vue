<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  ApiError, closePreEnrollment, declareGuardianRelationship, declareMarriageNotApplicable,
  getApplicantFile, getEnrollmentMunicipalities, getEnrollmentSupplement, getIdentity, getMarriageDeclaration,
  getMedicalRecord, getParentEnrollment, getPreEnrollment, linkPreEnrollmentParent,
  saveEnrollmentSupplement, savePreEnrollmentParent, savePreEnrollmentStudent,
  updateApplicantFile, updateMedicalRecord, updateMyData, updateParentEnrollment,
  type ApplicantFile, type MedicalData, type ParentEnrollmentData, type PreEnrollmentData, type PreEnrollmentParent,
  type SupplementData, type SupplementResource,
} from '@/lib/api'
import { pendingEnrollment } from '@/lib/enrollmentRequirements'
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
const ownParentFields: Field[] = [
  { key: 'fecha_nacimiento', column: 'per_fechanacimiento', label: 'Fecha de nacimiento', kind: 'date' },
  { key: 'direccion', column: 'dba_direccion', label: 'Dirección', max: 200 },
  { key: 'ocupacion', column: 'dba_ocupacion', label: 'Ocupación', max: 150 },
  { key: 'celular', column: 'dba_celular', label: 'Celular', kind: 'number' },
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
type SupplementField = { key: string; column: string; label: string; number?: boolean; catalog?: boolean }
const supplements: { key: SupplementResource; label: string; fields: SupplementField[]; id: string }[] = [
  { key: 'familiares_no_convive', label: 'Familiares que no conviven', id: 'fnc_codigo', fields: [
    { key: 'numero', column: 'fnc_numero', label: 'Número', number: true },
    { key: 'nombre', column: 'fnc_nombre', label: 'Nombre' },
    { key: 'parentesco', column: 'fnc_parentesco', label: 'Parentesco' },
    { key: 'direccion', column: 'fnc_direccion', label: 'Dirección' },
    { key: 'barrio', column: 'fnc_barrio', label: 'Barrio' },
    { key: 'celular', column: 'fnc_celular', label: 'Celular' },
    { key: 'telefono', column: 'fnc_telefono', label: 'Teléfono' },
  ] },
  { key: 'personas_referencia', label: 'Personas de referencia', id: 'pre_codigo', fields: [
    { key: 'nombre', column: 'pre_nombre', label: 'Nombre' },
    { key: 'parentesco', column: 'pre_parentesco', label: 'Parentesco' },
    { key: 'telefono', column: 'pre_telefono', label: 'Teléfono' },
    { key: 'nombre_estudiante', column: 'pre_nombreestudiante', label: 'Nombre del estudiante' },
  ] },
  { key: 'personas_retiro', label: 'Personas autorizadas para recoger', id: 'pere_codigo', fields: [
    { key: 'numero', column: 'pere_numero', label: 'Número', number: true },
    { key: 'cedula', column: 'pere_cedula', label: 'Documento' },
    { key: 'nombre', column: 'pere_nombre', label: 'Nombre' },
    { key: 'direccion', column: 'pere_direccion', label: 'Dirección' },
    { key: 'barrio', column: 'pere_barrio', label: 'Barrio' },
    { key: 'celular', column: 'pere_celular', label: 'Celular' },
    { key: 'telefono', column: 'pere_telefono', label: 'Teléfono' },
  ] },
  { key: 'patologias_ninio', label: 'Antecedentes y patologías', id: 'pani_codigo', fields: [
    { key: 'patologia', column: 'pani_patologia', label: 'Antecedente', catalog: true },
    { key: 'descripcion', column: 'pani_descripcion', label: 'Descripción' },
  ] },
  { key: 'razon_eleccion', label: 'Razón de elección', id: 'rel_codigo', fields: [
    { key: 'porque_eligio', column: 'rel_porqueeligio', label: '¿Por qué eligió el colegio?' },
    { key: 'medio_entero', column: 'rel_medioentero', label: '¿Cómo se enteró?' },
  ] },
  { key: 'tipo_union_familiar', label: 'Unión familiar', id: 'tuf_codigo', fields: [
    { key: 'tipo_union', column: 'tuf_tipounion', label: 'Tipo de unión', catalog: true },
    { key: 'descripcion', column: 'tuf_descripcion', label: 'Descripción' },
    { key: 'patria_potestad', column: 'tuf_patriapotestad', label: 'Patria potestad (según formulario)', number: true },
  ] },
]

const students = computed(() => account.family.filter(member => member.relacion === 'estudiante'))
const selected = ref('')
const marriageStudent = ref('')
const marriageDeclared = ref(false)
const marriageYear = ref<number | null>(null)
const parent = ref<ParentEnrollmentData | null>(null)
const file = ref<ApplicantFile | null>(null)
const medical = ref<MedicalData>(null)
const step = ref<'inscripcion' | 'prematricula' | 'matricula'>('inscripcion')
const pre = ref<PreEnrollmentData | null>(null)
const preDate = ref('')
const preGrade = ref('')
const preStudent = reactive<Record<string, string>>({
  tipo_identificacion: '', nombre: '', segundo_nombre: '', primer_apellido: '', segundo_apellido: '',
  genero: '', direccion: '', lugar_expedicion: '',
})
const preAutoSave = ref<'idle' | 'saving' | 'saved' | 'error'>('idle')
const preAutoSaveMsg = ref('')
const linkFatherId = ref('')
const linkMotherId = ref('')
let preSaveTimer: ReturnType<typeof setTimeout> | null = null
let preSaving = false
const supplementResource = ref<SupplementResource>('familiares_no_convive')
const supplement = ref<SupplementData | null>(null)
const supplementRecord = ref('')
const supplementValues = reactive<Record<string, string>>({})
const reason = ref('')
const study = reactive({ grado: '', colegio: '', ciudad: '', anio: '' })
const relationChoice = ref<1 | 2>(1)
const birthDepartment = ref('')
const residenceDepartment = ref('')
const birthMunicipalities = ref<{ codigo: string; nombre: string }[]>([])
const residenceMunicipalities = ref<{ codigo: string; nombre: string }[]>([])
const values = reactive<Record<string, string>>({})
const initial = reactive<Record<string, string>>({})
const loading = ref(false)
const saving = ref('')
const error = ref('')
const notice = ref('')
let generation = 0
const canEditApplicant = computed(() => file.value?.edicion_habilitada === true)
const canEditMedical = computed(() => medical.value !== null && file.value?.vigencia_abierta === true && file.value?.estado?.eni_estado === 2)
const ownRelation = computed(() => students.value.find(member => member.persona_id === selected.value)?.parentesco)
const missing = computed(() => pendingEnrollment(file.value?.faltantes_inscripcion_preliminares ?? [], session.identity?.persona_id))
const selectedSupplement = computed(() => supplements.find(item => item.key === supplementResource.value)!)
const requiredApplicantColumns = new Set([
  'per_nombre', 'per_primerapellido', 'per_fechanacimiento', 'per_nacionalidad',
  'dba_direccion', 'dba_municipioresidencia', 'din_vivecon', 'din_gradoingresar',
  'din_estudiosanteriores', 'din_tienefamiliar',
])
function requiredApplicant(field: Field): boolean {
  return requiredApplicantColumns.has(field.column)
    || (field.column === 'per_municipionacimiento' && values['aspirante.nacionalidad'] === '1')
    || (field.column === 'din_parentesco' && values['aspirante.tiene_familiar'] === '1')
}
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
  pre.value = null
  supplement.value = null
  step.value = 'inscripcion'
  reason.value = ''
  for (const field of medicalFields) {
    values[`medica.${field.key}`] = ''
    initial[`medica.${field.key}`] = ''
  }
  birthDepartment.value = ''
  residenceDepartment.value = ''
  birthMunicipalities.value = []
  residenceMunicipalities.value = []
  if (!id) return
  if (ownRelation.value !== 1 && ownRelation.value !== 2) return
  loading.value = true
  error.value = ''
  try {
    const result = await getApplicantFile(id)
    if (current !== generation) return
    file.value = result
    hydrate(applicantFields.slice(0, 9), result.persona as unknown as Record<string, unknown>, 'aspirante')
    hydrate(applicantFields.slice(9, 12), result.datos_basicos as unknown as Record<string, unknown>, 'aspirante')
    hydrate(applicantFields.slice(12), result.inscripcion, 'aspirante')
    reason.value = result.recomendacion?.rec_motivoeleccion ?? ''
  } catch (cause) {
    if (current === generation) error.value = errorMessage(cause)
  } finally {
    if (current === generation) loading.value = false
  }
}

function hydratePre(result: PreEnrollmentData) {
  pre.value = result
  preDate.value = result.matricula?.dma_fechamatricula?.slice(0, 10) ?? ''
  preGrade.value = result.matricula?.dma_gradoingresar == null ? '' : String(result.matricula.dma_gradoingresar)
  const s = result.estudiante
  preStudent.tipo_identificacion = s?.per_tipoidentificacion == null ? '' : String(s.per_tipoidentificacion)
  preStudent.nombre = s?.per_nombre ?? ''
  preStudent.segundo_nombre = s?.per_segundonombre ?? ''
  preStudent.primer_apellido = s?.per_primerapellido ?? ''
  preStudent.segundo_apellido = s?.per_segundoapellido ?? ''
  preStudent.genero = s?.per_genero ?? ''
  preStudent.direccion = s?.dba_direccion ?? ''
  preStudent.lugar_expedicion = s?.dba_lugarexpedicion ?? ''
}

async function loadPreEnrollment() {
  const id = selected.value
  const current = generation
  if (!id) return
  const result = await getPreEnrollment(id)
  if (current !== generation || id !== selected.value) return
  hydratePre(result)
}

const preCanStart = computed(() => {
  const estado = file.value?.estado?.eni_estado
  return file.value?.vigencia_abierta === true && (estado == null || estado === 1)
})

async function loadStep() {
  const id = selected.value
  const current = generation
  if (!id || !file.value?.vigencia_abierta) return
  try {
    if (step.value === 'prematricula' && preCanStart.value && !pre.value) {
      await loadPreEnrollment()
    }
    if (step.value === 'matricula' && file.value.estado?.eni_estado === 2) {
      if (medical.value === null) {
        const record = await getMedicalRecord(id)
        if (current !== generation) return
        medical.value = record ?? {}
        hydrate(medicalFields, record, 'medica')
      }
      await loadSupplement()
    }
  } catch (cause) { error.value = errorMessage(cause) }
}

function schedulePreSave() {
  if (!pre.value?.edicion_habilitada || preSaving) return
  if (preSaveTimer) clearTimeout(preSaveTimer)
  preSaveTimer = setTimeout(() => { void savePreDraft() }, 900)
}

async function savePreDraft() {
  if (!selected.value || !pre.value?.edicion_habilitada) return
  preSaving = true
  preAutoSave.value = 'saving'
  preAutoSaveMsg.value = 'Guardando...'
  try {
    await savePreEnrollmentStudent(selected.value, {
      fecha: preDate.value || null,
      grado_ingresar: preGrade.value ? Number(preGrade.value) : null,
      tipo_identificacion: preStudent.tipo_identificacion ? Number(preStudent.tipo_identificacion) : null,
      nombre: preStudent.nombre || null,
      segundo_nombre: preStudent.segundo_nombre || null,
      primer_apellido: preStudent.primer_apellido || null,
      segundo_apellido: preStudent.segundo_apellido || null,
      genero: preStudent.genero || null,
      direccion: preStudent.direccion || null,
      lugar_expedicion: preStudent.lugar_expedicion || null,
    })
    preAutoSave.value = 'saved'
    preAutoSaveMsg.value = 'Cambios guardados.'
  } catch (cause) {
    preAutoSave.value = 'error'
    preAutoSaveMsg.value = errorMessage(cause)
  } finally {
    preSaving = false
  }
}

async function saveParentDraft(parent: PreEnrollmentParent) {
  if (!selected.value || !pre.value?.edicion_habilitada) return
  preAutoSave.value = 'saving'
  preAutoSaveMsg.value = 'Guardando datos del padre/madre...'
  try {
    await savePreEnrollmentParent(selected.value, {
      padre_id: parent.per_codigo,
      nombre: parent.per_nombre,
      segundo_nombre: parent.per_segundonombre,
      primer_apellido: parent.per_primerapellido,
      segundo_apellido: parent.per_segundoapellido,
      correo: parent.dba_correo == null ? null : String(parent.dba_correo),
      celular: parent.dba_celular == null ? null : String(parent.dba_celular),
    })
    preAutoSave.value = 'saved'
    preAutoSaveMsg.value = 'Datos del padre/madre guardados.'
    await loadPreEnrollment()
  } catch (cause) {
    preAutoSave.value = 'error'
    preAutoSaveMsg.value = errorMessage(cause)
  }
}

async function linkParent(role: 1 | 2) {
  const identificacion = (role === 1 ? linkFatherId.value : linkMotherId.value).trim()
  if (!identificacion) { preAutoSave.value = 'error'; preAutoSaveMsg.value = 'Ingrese el nǧmero de identificaci��n.'; return }
  if (!window.confirm(`��Estǭ seguro que el nǧmero de identificaci��n es: ${identificacion}?`)) return
  preAutoSave.value = 'saving'
  preAutoSaveMsg.value = 'Vinculando...'
  try {
    await linkPreEnrollmentParent(selected.value, { tipo: role, identificacion })
    if (role === 1) linkFatherId.value = ''
    else linkMotherId.value = ''
    await loadPreEnrollment()
    preAutoSave.value = 'saved'
    preAutoSaveMsg.value = 'Padre/madre vinculado.'
  } catch (cause) {
    preAutoSave.value = 'error'
    preAutoSaveMsg.value = errorMessage(cause)
  }
}

async function submitPreEnrollment() {
  if (!selected.value) return
  if (preSaveTimer) { clearTimeout(preSaveTimer); preSaveTimer = null }
  await savePreDraft()
  if (preAutoSave.value === 'error') return
  saving.value = 'prematricula'
  error.value = ''
  try {
    await closePreEnrollment(selected.value)
    await loadPreEnrollment()
    await loadStudent(selected.value)
    notice.value = 'Prematr��cula guardada y finalizada. El colegio continuarǭ con la revisi��n.'
  } catch (cause) {
    error.value = errorMessage(cause)
  } finally {
    saving.value = ''
  }
}

async function loadSupplement() {
  const id = selected.value
  const current = generation
  if (!id || step.value !== 'matricula' || file.value?.estado?.eni_estado !== 2) return
  supplement.value = null
  try {
    const result = await getEnrollmentSupplement(id, supplementResource.value)
    if (current !== generation || id !== selected.value) return
    supplement.value = result
    selectSupplementRecord('')
  } catch (cause) { error.value = errorMessage(cause) }
}

function selectSupplementRecord(id: string) {
  supplementRecord.value = id
  const config = selectedSupplement.value
  const record = supplement.value?.data.find(item => String(item[config.id]) === id)
  for (const field of config.fields) supplementValues[field.key] = String(record?.[field.column] ?? '')
}

async function saveSupplement() {
  const config = selectedSupplement.value
  const data: Record<string, string | number | null> = {}
  for (const field of config.fields) {
    const value = supplementValues[field.key]?.trim() ?? ''
    if (value) data[field.key] = field.number || field.catalog ? Number(value) : value
  }
  if (!Object.keys(data).length) { error.value = 'Completa al menos un dato del registro.'; return }
  saving.value = 'suplemento'
  error.value = ''
  try {
    await saveEnrollmentSupplement(selected.value, config.key, data, supplementRecord.value || undefined)
    await loadSupplement()
    notice.value = 'Datos guardados. La etapa no se finalizó automáticamente.'
  } catch (cause) { error.value = errorMessage(cause) }
  finally { saving.value = '' }
}


async function saveReason() {
  if (!reason.value.trim()) { error.value = 'Escribe el motivo de elección del colegio.'; return }
  saving.value = 'motivo'
  error.value = ''
  try {
    await updateApplicantFile(selected.value, { recomendacion: { motivo_eleccion: reason.value.trim() } })
    const result = await getApplicantFile(selected.value)
    file.value = result
    notice.value = 'Motivo guardado.'
  } catch (cause) { error.value = errorMessage(cause) }
  finally { saving.value = '' }
}

async function saveStudy() {
  const data = Object.fromEntries(Object.entries(study).filter(([, value]) => value.trim()))
  if (!Object.keys(data).length) { error.value = 'Completa al menos un dato del estudio.'; return }
  saving.value = 'estudio'
  error.value = ''
  try {
    await updateApplicantFile(selected.value, { estudios: [data] })
    file.value = await getApplicantFile(selected.value)
    Object.assign(study, { grado: '', colegio: '', ciudad: '', anio: '' })
    notice.value = 'Estudio anterior registrado.'
  } catch (cause) { error.value = errorMessage(cause) }
  finally { saving.value = '' }
}

async function declareRelation() {
  if (!selected.value || saving.value) return
  if (!window.confirm(`¿Confirmas que eres ${relationChoice.value === 1 ? 'el padre' : 'la madre'} del aspirante seleccionado?`)) return
  saving.value = 'vinculo'
  error.value = ''
  try {
    await declareGuardianRelationship(selected.value, relationChoice.value)
    session.identity = await getIdentity()
    await loadAccount(true)
    parent.value = await getParentEnrollment()
    hydrate(parentFields, parent.value as unknown as Record<string, unknown>, 'padre')
    await loadStudent(selected.value)
    notice.value = 'Tu parentesco quedó vinculado al expediente.'
  } catch (cause) { error.value = errorMessage(cause) }
  finally { saving.value = '' }
}

async function save(section: 'estudiante' | 'padre' | 'propios' | 'aspirante' | 'medica') {
  const fields = section === 'estudiante' ? studentFields : section === 'padre' ? parentFields : section === 'propios' ? ownParentFields : section === 'aspirante' ? applicantFields : medicalFields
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
    } else if (section === 'propios') {
      await updateMyData(patch)
      await loadAccount(true)
      hydrate(ownParentFields.slice(0, 1), account.data?.persona as unknown as Record<string, unknown>, 'propios')
      hydrate(ownParentFields.slice(1), account.data?.datos_basicos as unknown as Record<string, unknown>, 'propios')
    } else if (section === 'padre') {
      await updateParentEnrollment(patch)
      parent.value = await getParentEnrollment()
      hydrate(parentFields, parent.value as unknown as Record<string, unknown>, 'padre')
    } else if (section === 'aspirante') {
      await updateApplicantFile(selected.value, patch)
      const result = await getApplicantFile(selected.value)
      file.value = result
      hydrate(applicantFields.slice(0, 9), result.persona as unknown as Record<string, unknown>, 'aspirante')
      hydrate(applicantFields.slice(9, 12), result.datos_basicos as unknown as Record<string, unknown>, 'aspirante')
      hydrate(applicantFields.slice(12), result.inscripcion, 'aspirante')
    } else {
      await updateMedicalRecord(selected.value, patch)
      const record = await getMedicalRecord(selected.value)
      medical.value = record ?? {}
      hydrate(medicalFields, record, 'medica')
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
  if (role.value === 'guardian') {
    hydrate(ownParentFields.slice(0, 1), account.data?.persona as unknown as Record<string, unknown>, 'propios')
    hydrate(ownParentFields.slice(1), account.data?.datos_basicos as unknown as Record<string, unknown>, 'propios')
  }
  selected.value = principalStudents.value[0]?.persona_id ?? ''
  marriageStudent.value = students.value[0]?.persona_id ?? ''
})
watch(selected, id => { notice.value = ''; void loadStudent(id) })
watch(marriageStudent, id => { void loadMarriage(id) })
watch(step, () => { void loadStep() })
watch(supplementResource, () => { if (step.value === 'matricula') void loadSupplement() })
watch(birthDepartment, async department => {
  birthMunicipalities.value = []
  if (!selected.value || !department) return
  const id = selected.value
  try {
    const result = await getEnrollmentMunicipalities(id, department)
    if (id === selected.value && department === birthDepartment.value) birthMunicipalities.value = result.municipios
  } catch (cause) { error.value = errorMessage(cause) }
})
watch(residenceDepartment, async department => {
  residenceMunicipalities.value = []
  if (!selected.value || !department) return
  const id = selected.value
  try {
    const result = await getEnrollmentMunicipalities(id, department)
    if (id === selected.value && department === residenceDepartment.value) residenceMunicipalities.value = result.municipios
  } catch (cause) { error.value = errorMessage(cause) }
})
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

    <BaseCard v-if="role === 'guardian'">
      <h2 class="mb-2 text-base font-semibold">Mis datos personales</h2>
      <p class="mb-4 text-xs text-on-surface-variant">Completa tus propios datos; ningún otro familiar puede editarlos desde esta cuenta.</p>
      <form class="space-y-4" @submit.prevent="save('propios')">
        <div class="grid gap-4 sm:grid-cols-2">
          <div v-for="field in ownParentFields" :key="field.key">
            <label class="label" :for="`propios-${field.key}`">{{ field.label }} <span v-if="['per_fechanacimiento', 'dba_ocupacion', 'dba_direccion', 'dba_celular'].includes(field.column)" aria-label="Obligatorio">*</span></label>
            <input :id="`propios-${field.key}`" v-model="values[`propios.${field.key}`]" class="input" :type="field.kind === 'date' ? 'date' : field.kind === 'number' ? 'number' : 'text'" :maxlength="field.max" />
          </div>
        </div>
        <BaseButton type="submit" :loading="saving === 'propios'">Guardar mis datos</BaseButton>
      </form>
    </BaseCard>

    <BaseCard v-if="session.identity?.tipos.includes(4)">
      <h2 class="mb-2 text-base font-semibold">Mis datos como padre o madre</h2>
      <p class="mb-4 text-xs text-on-surface-variant">Cada padre o madre completa únicamente su información propia.</p>
      <form class="space-y-4" @submit.prevent="save('padre')">
        <div class="grid gap-4 sm:grid-cols-2">
          <div v-for="field in parentFields" :key="field.key">
              <label class="label" :for="`padre-${field.key}`">{{ field.label }} <span v-if="['dpa_vive', 'dpa_niveleducativo'].includes(field.column)" aria-label="Obligatorio">*</span></label>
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
        <div v-if="ownRelation !== 1 && ownRelation !== 2" class="mb-4 rounded-xl border border-outline-variant p-4">
          <p class="mb-3 text-sm">Para completar el expediente, confirma tu parentesco con este aspirante. Solo se vinculará tu propia cuenta.</p>
          <label class="label" for="own-relation">Soy… *</label>
          <select id="own-relation" v-model.number="relationChoice" class="select mb-3">
            <option :value="1">El padre</option><option :value="2">La madre</option>
          </select>
          <BaseButton :loading="saving === 'vinculo'" @click="declareRelation">Confirmar mi parentesco</BaseButton>
        </div>
        <p v-if="loading" role="status">Cargando expediente…</p>
        <template v-if="file && !loading">
          <p v-if="file.motivo_bloqueo" role="status" class="mb-3 rounded-xl bg-warning-soft/60 p-3 text-sm">{{ file.motivo_bloqueo }}</p>
          <p class="mb-3 text-sm">Vigencia {{ file.vigencia ?? 'sin abrir' }} · Diagnóstico: {{ file.diagnostico_registrado ? 'registrado' : 'pendiente' }}. Un diagnóstico registrado no implica aprobación.</p>
          <div class="mb-5 rounded-xl border border-outline-variant/60 p-4 text-sm">
            <h3 class="font-semibold">Datos pendientes de revisar</h3>
            <p class="mb-2 text-xs text-on-surface-variant">Orientación preliminar; el colegio confirma los requisitos antes de aprobar.</p>
            <ul v-if="missing.length" class="grid gap-1 sm:grid-cols-2">
              <li v-for="(item, index) in missing" :key="index" class="text-xs">
                <span class="font-semibold">{{ item.section }}:</span> {{ item.label }}
              </li>
            </ul>
            <p v-else class="text-xs">Sin faltantes preliminares detectados. No equivale a aprobación.</p>
          </div>
          <nav class="mb-5 flex flex-wrap gap-2" aria-label="Etapas del expediente">
            <button type="button" class="chip" :class="step === 'inscripcion' ? 'bg-primary text-white' : 'bg-surface-low'" @click="step = 'inscripcion'">Inscripción</button>
            <button type="button" class="chip" :disabled="!preCanStart" :class="step === 'prematricula' ? 'bg-primary text-white' : 'bg-surface-low'" @click="step = 'prematricula'">Prematrícula</button>
            <button type="button" class="chip" :disabled="file.estado?.eni_estado !== 2" :class="step === 'matricula' ? 'bg-primary text-white' : 'bg-surface-low'" @click="step = 'matricula'">Matrícula</button>
          </nav>
          <template v-if="step === 'inscripcion'">
            <h3 class="mb-3 font-semibold">Datos del aspirante</h3>
            <p class="mb-3 text-xs text-on-surface-variant">* Obligatorio antes de finalizar la inscripción. Puedes guardar un borrador incompleto.</p>
            <div class="mb-4 grid gap-4 sm:grid-cols-2">
              <div><label class="label" for="birth-department">Departamento de nacimiento</label>
                <select id="birth-department" v-model="birthDepartment" class="select" :disabled="!canEditApplicant">
                  <option value="">Selecciona un departamento</option>
                  <option v-for="option in file.catalogos?.departamentos ?? []" :key="option.codigo" :value="option.codigo">{{ option.nombre }}</option>
                </select>
              </div>
              <div><label class="label" for="residence-department">Departamento de residencia</label>
                <select id="residence-department" v-model="residenceDepartment" class="select" :disabled="!canEditApplicant">
                  <option value="">Selecciona un departamento</option>
                  <option v-for="option in file.catalogos?.departamentos ?? []" :key="option.codigo" :value="option.codigo">{{ option.nombre }}</option>
                </select>
              </div>
            </div>
          <form class="space-y-4" @submit.prevent="save('aspirante')">
            <div class="grid gap-4 sm:grid-cols-2">
              <div v-for="field in applicantFields" :key="field.key">
                <label class="label" :for="`aspirante-${field.key}`">
                  {{ field.label }} <span v-if="requiredApplicant(field)" aria-label="Obligatorio">*</span>
                </label>
                <select v-if="field.kind === 'flag'" :id="`aspirante-${field.key}`" v-model="values[`aspirante.${field.key}`]" class="select" :disabled="!canEditApplicant">
                  <option value="">Sin informar</option><option value="1">Sí</option><option value="0">No</option>
                </select>
                <select v-else-if="field.key === 'nacionalidad'" :id="`aspirante-${field.key}`" v-model="values[`aspirante.${field.key}`]" class="select" :disabled="!canEditApplicant">
                  <option value="">Selecciona una opción</option><option value="1">Colombiana</option><option value="0">Otra</option>
                </select>
                <select v-else-if="field.key === 'genero'" :id="`aspirante-${field.key}`" v-model="values[`aspirante.${field.key}`]" class="select" :disabled="!canEditApplicant">
                  <option value="">Selecciona una opción</option><option value="1">Masculino</option><option value="2">Femenino</option>
                </select>
                <select v-else-if="field.key === 'municipio_nacimiento'" :id="`aspirante-${field.key}`" v-model="values[`aspirante.${field.key}`]" class="select" :disabled="!canEditApplicant || !birthDepartment">
                  <option value="">{{ birthDepartment ? 'Selecciona un municipio' : 'Primero selecciona el departamento' }}</option>
                  <option v-if="values[`aspirante.${field.key}`] && !birthMunicipalities.some(option => option.codigo === values[`aspirante.${field.key}`])" :value="values[`aspirante.${field.key}`]">Municipio registrado; selecciona su departamento</option>
                  <option v-for="option in birthMunicipalities" :key="option.codigo" :value="String(option.codigo)">{{ option.nombre }}</option>
                </select>
                <select v-else-if="field.key === 'grado_ingresar'" :id="`aspirante-${field.key}`" v-model="values[`aspirante.${field.key}`]" class="select" :disabled="!canEditApplicant">
                  <option value="">Selecciona un grado</option>
                  <option v-for="option in file.catalogos?.grados ?? []" :key="option.codigo" :value="option.codigo">{{ option.nombre }}</option>
                </select>
                <select v-else-if="field.key === 'parentesco' && file.catalogos?.parentescos" :id="`aspirante-${field.key}`" v-model="values[`aspirante.${field.key}`]" class="select" :disabled="!canEditApplicant || values['aspirante.tiene_familiar'] !== '1'">
                  <option value="">Selecciona un parentesco</option>
                  <option v-for="option in file.catalogos.parentescos" :key="option.codigo" :value="option.codigo">{{ option.nombre }}</option>
                </select>
                <select v-else-if="field.key === 'municipio_residencia'" :id="`aspirante-${field.key}`" v-model="values[`aspirante.${field.key}`]" class="select" :disabled="!canEditApplicant || !residenceDepartment">
                  <option value="">{{ residenceDepartment ? 'Selecciona un municipio' : 'Primero selecciona el departamento' }}</option>
                  <option v-if="values[`aspirante.${field.key}`] && !residenceMunicipalities.some(option => option.codigo === values[`aspirante.${field.key}`])" :value="values[`aspirante.${field.key}`]">Municipio registrado; selecciona su departamento</option>
                  <option v-for="option in residenceMunicipalities" :key="option.codigo" :value="String(option.codigo)">{{ option.nombre }}</option>
                </select>
                <input v-else :id="`aspirante-${field.key}`" v-model="values[`aspirante.${field.key}`]" class="input" :type="field.kind === 'date' ? 'date' : field.kind === 'number' ? 'number' : 'text'" :maxlength="field.max" :disabled="!canEditApplicant" />
              </div>
            </div>
            <BaseButton type="submit" :loading="saving === 'aspirante'" :disabled="!canEditApplicant">Guardar expediente parcial</BaseButton>
          </form>
          <section class="mt-6 border-t border-outline-variant pt-5">
            <h3 class="mb-3 font-semibold">Recomendación y estudios anteriores</h3>
            <form class="mb-5 space-y-2" @submit.prevent="saveReason">
              <label class="label" for="selection-reason">Motivo de elección del colegio *</label>
              <textarea id="selection-reason" v-model="reason" class="textarea" rows="3" :disabled="!canEditApplicant" />
              <BaseButton type="submit" :loading="saving === 'motivo'" :disabled="!canEditApplicant">Guardar motivo</BaseButton>
            </form>
            <p class="mb-2 text-xs">Estudios anteriores registrados: {{ file.estudios?.length ?? 0 }}</p>
            <form class="grid gap-3 sm:grid-cols-2" @submit.prevent="saveStudy">
              <div v-for="key in (['grado', 'colegio', 'ciudad', 'anio'] as const)" :key="key">
                <label class="label" :for="`study-${key}`">{{ ({ grado: 'Grado', colegio: 'Institución', ciudad: 'Ciudad', anio: 'Año' })[key] }}</label>
                <input :id="`study-${key}`" v-model="study[key]" class="input" :disabled="!canEditApplicant" />
              </div>
              <BaseButton type="submit" :loading="saving === 'estudio'" :disabled="!canEditApplicant">Agregar estudio</BaseButton>
            </form>
          </section>
          </template>
          <section v-if="step === 'prematricula'" class="space-y-5">
            <div class="flex items-start justify-between gap-3">
              <div>
                <h3 class="font-semibold">Prematrícula</h3>
                <p class="text-xs text-on-surface-variant">Completa los datos como en el formulario institucional. Los cambios se guardan automáticamente.</p>
              </div>
              <p class="text-xs" :class="preAutoSave === 'error' ? 'text-error' : 'text-on-surface-variant'" role="status" aria-live="polite">{{ preAutoSaveMsg }}</p>
            </div>
            <p v-if="!pre">Cargando formulario de prematrícula…</p>
            <template v-else>
              <div class="grid gap-4 sm:grid-cols-2">
                <div><label class="label" for="pre-date">Fecha *</label><input id="pre-date" v-model="preDate" type="date" class="input" :disabled="!pre.edicion_habilitada" @change="schedulePreSave" /></div>
                <div><label class="label" for="pre-grade">Grado a ingresar *</label>
                  <select id="pre-grade" v-model="preGrade" class="select" :disabled="!pre.edicion_habilitada" @change="schedulePreSave">
                    <option value="">Seleccione...</option>
                    <option v-for="grade in file.catalogos?.grados ?? []" :key="grade.codigo" :value="grade.codigo">{{ grade.nombre }}</option>
                  </select>
                </div>
              </div>

              <div class="border-t border-outline-variant pt-4">
                <h4 class="mb-3 text-sm font-semibold">Información personal del estudiante</h4>
                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div><label class="label" for="pre-tipo-id">Tipo de identificación *</label><input id="pre-tipo-id" v-model="preStudent.tipo_identificacion" class="input" type="number" min="1" :disabled="!pre.edicion_habilitada" @change="schedulePreSave" /></div>
                  <div><label class="label" for="pre-identificacion"># de identificación</label><input id="pre-identificacion" class="input" :value="pre.estudiante?.per_identificacion ?? ''" readonly /></div>
                  <div><label class="label" for="pre-lugar-exp">Lugar de expedición</label><input id="pre-lugar-exp" v-model="preStudent.lugar_expedicion" class="input" :disabled="!pre.edicion_habilitada" @change="schedulePreSave" /></div>
                  <div><label class="label" for="pre-nombre">1er nombre *</label><input id="pre-nombre" v-model="preStudent.nombre" class="input" :disabled="!pre.edicion_habilitada" @change="schedulePreSave" /></div>
                  <div><label class="label" for="pre-segundo-nombre">2do nombre</label><input id="pre-segundo-nombre" v-model="preStudent.segundo_nombre" class="input" :disabled="!pre.edicion_habilitada" @change="schedulePreSave" /></div>
                  <div><label class="label" for="pre-primer-apellido">1er apellido *</label><input id="pre-primer-apellido" v-model="preStudent.primer_apellido" class="input" :disabled="!pre.edicion_habilitada" @change="schedulePreSave" /></div>
                  <div><label class="label" for="pre-segundo-apellido">2do apellido</label><input id="pre-segundo-apellido" v-model="preStudent.segundo_apellido" class="input" :disabled="!pre.edicion_habilitada" @change="schedulePreSave" /></div>
                  <div><label class="label" for="pre-genero">Género *</label>
                    <select id="pre-genero" v-model="preStudent.genero" class="select" :disabled="!pre.edicion_habilitada" @change="schedulePreSave">
                      <option value="">Seleccione...</option><option value="2">Femenino</option><option value="1">Masculino</option>
                    </select>
                  </div>
                  <div class="sm:col-span-2"><label class="label" for="pre-direccion">Dirección y barrio *</label><input id="pre-direccion" v-model="preStudent.direccion" class="input" :disabled="!pre.edicion_habilitada" @change="schedulePreSave" /></div>
                </div>
              </div>

              <div class="border-t border-outline-variant pt-4">
                <h4 class="mb-3 text-sm font-semibold">Información del padre</h4>
                <template v-if="pre.padres.find(p => Number(p.rol) === 1)">
                  <div v-for="p in pre.padres.filter(x => Number(x.rol) === 1)" :key="p.per_codigo" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div><label class="label" :for="`pf-id-${p.per_codigo}`">Identificación *</label><input :id="`pf-id-${p.per_codigo}`" class="input" :value="p.per_identificacion ?? ''" readonly /></div>
                    <div><label class="label" :for="`pf-n1-${p.per_codigo}`">1er nombre *</label><input :id="`pf-n1-${p.per_codigo}`" v-model="p.per_nombre" class="input" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                    <div><label class="label" :for="`pf-n2-${p.per_codigo}`">2do nombre</label><input :id="`pf-n2-${p.per_codigo}`" v-model="p.per_segundonombre" class="input" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                    <div><label class="label" :for="`pf-a1-${p.per_codigo}`">1er apellido *</label><input :id="`pf-a1-${p.per_codigo}`" v-model="p.per_primerapellido" class="input" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                    <div><label class="label" :for="`pf-a2-${p.per_codigo}`">2do apellido</label><input :id="`pf-a2-${p.per_codigo}`" v-model="p.per_segundoapellido" class="input" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                    <div><label class="label" :for="`pf-mail-${p.per_codigo}`">Correo electrónico *</label><input :id="`pf-mail-${p.per_codigo}`" v-model="p.dba_correo" class="input" type="email" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                    <div><label class="label" :for="`pf-cel-${p.per_codigo}`">N° celular *</label><input :id="`pf-cel-${p.per_codigo}`" v-model="p.dba_celular" class="input" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                  </div>
                </template>
                <div v-else class="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div><label class="label" for="link-father-id">Ingrese el número de identificación *</label><input id="link-father-id" v-model="linkFatherId" class="input" type="text" :disabled="!pre.edicion_habilitada" /></div>
                  <BaseButton type="button" :disabled="!pre.edicion_habilitada" @click="linkParent(1)">Vincular padre</BaseButton>
                </div>
              </div>

              <div class="border-t border-outline-variant pt-4">
                <h4 class="mb-3 text-sm font-semibold">Información de la madre</h4>
                <template v-if="pre.padres.find(p => Number(p.rol) === 2)">
                  <div v-for="p in pre.padres.filter(x => Number(x.rol) === 2)" :key="p.per_codigo" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div><label class="label" :for="`pm-id-${p.per_codigo}`">Identificación *</label><input :id="`pm-id-${p.per_codigo}`" class="input" :value="p.per_identificacion ?? ''" readonly /></div>
                    <div><label class="label" :for="`pm-n1-${p.per_codigo}`">1er nombre *</label><input :id="`pm-n1-${p.per_codigo}`" v-model="p.per_nombre" class="input" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                    <div><label class="label" :for="`pm-n2-${p.per_codigo}`">2do nombre</label><input :id="`pm-n2-${p.per_codigo}`" v-model="p.per_segundonombre" class="input" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                    <div><label class="label" :for="`pm-a1-${p.per_codigo}`">1er apellido *</label><input :id="`pm-a1-${p.per_codigo}`" v-model="p.per_primerapellido" class="input" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                    <div><label class="label" :for="`pm-a2-${p.per_codigo}`">2do apellido</label><input :id="`pm-a2-${p.per_codigo}`" v-model="p.per_segundoapellido" class="input" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                    <div><label class="label" :for="`pm-mail-${p.per_codigo}`">Correo electrónico *</label><input :id="`pm-mail-${p.per_codigo}`" v-model="p.dba_correo" class="input" type="email" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                    <div><label class="label" :for="`pm-cel-${p.per_codigo}`">N° celular *</label><input :id="`pm-cel-${p.per_codigo}`" v-model="p.dba_celular" class="input" :disabled="!pre.edicion_habilitada" @change="saveParentDraft(p)" /></div>
                  </div>
                </template>
                <div v-else class="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div><label class="label" for="link-mother-id">Ingrese el número de identificación *</label><input id="link-mother-id" v-model="linkMotherId" class="input" type="text" :disabled="!pre.edicion_habilitada" /></div>
                  <BaseButton type="button" :disabled="!pre.edicion_habilitada" @click="linkParent(2)">Vincular madre</BaseButton>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-3 border-t border-outline-variant pt-4">
                <BaseButton type="button" :loading="saving === 'prematricula'" :disabled="!pre.edicion_habilitada" @click="submitPreEnrollment">Guardar</BaseButton>
                <p class="text-xs text-on-surface-variant">Al guardar se finaliza la prematrícula (como el proceso institucional). Se requiere al menos un padre o madre vinculado con datos completos.</p>
              </div>
            </template>
          </section>
          <section v-if="step === 'matricula'" class="mt-6 border-t border-outline-variant pt-5">
            <h3 class="mb-2 font-semibold">Ficha médica</h3>
            <p class="mb-4 text-xs text-on-surface-variant">Datos sensibles; solo el acudiente principal puede verlos. La edición requiere etapa de matrícula habilitada por el colegio.</p>
            <p v-if="medical === null">Cargando ficha médica…</p>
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
            <div class="mt-6 border-t border-outline-variant pt-5">
              <h3 class="mb-2 font-semibold">Complementos de matrícula</h3>
              <label class="label" for="supplement-kind">Formulario</label>
              <select id="supplement-kind" v-model="supplementResource" class="select mb-4">
                <option v-for="item in supplements" :key="item.key" :value="item.key">{{ item.label }}</option>
              </select>
              <p v-if="!supplement" role="status">Cargando formulario…</p>
              <template v-else>
                <label class="label" for="supplement-record">Registro</label>
                <select id="supplement-record" class="select mb-3" :value="supplementRecord" @change="selectSupplementRecord(($event.target as HTMLSelectElement).value)">
                  <option value="">Agregar registro</option>
                  <option v-for="(record, index) in supplement.data" :key="String(record[selectedSupplement.id])" :value="String(record[selectedSupplement.id])">Registro {{ index + 1 }}</option>
                </select>
                <form class="grid gap-4 sm:grid-cols-2" @submit.prevent="saveSupplement">
                  <div v-for="field in selectedSupplement.fields" :key="field.key">
                    <label class="label" :for="`supplement-${field.key}`">{{ field.label }}</label>
                    <select v-if="field.catalog" :id="`supplement-${field.key}`" v-model="supplementValues[field.key]" class="select" :disabled="!supplement.edicion_habilitada">
                      <option value="">Selecciona una opción</option>
                      <option v-for="option in supplement.opciones" :key="option.codigo" :value="String(option.codigo)">{{ option.nombre }}</option>
                    </select>
                    <input v-else :id="`supplement-${field.key}`" v-model="supplementValues[field.key]" class="input" :type="field.number ? 'number' : 'text'" :disabled="!supplement.edicion_habilitada" />
                  </div>
                  <div class="sm:col-span-2"><BaseButton type="submit" :loading="saving === 'suplemento'" :disabled="!supplement.edicion_habilitada">Guardar complemento</BaseButton></div>
                </form>
              </template>
            </div>
          </section>
        </template>
      </template>
    </BaseCard>
  </div>
</template>
