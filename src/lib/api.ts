const BASE_URL = '/backend'

export class ApiError extends Error {
  readonly status: number
  readonly errors?: Record<string, string[]>

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string[]>,
  ) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

function csrfToken(): string | undefined {
  const cookie = document.cookie.split('; ').find((item) => item.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : undefined
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')
  headers.set('X-Requested-With', 'XMLHttpRequest')
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  if (options.body && !headers.has('Content-Type') && !isFormData) headers.set('Content-Type', 'application/json')
  const token = csrfToken()
  if (token && options.method && options.method.toUpperCase() !== 'GET') headers.set('X-XSRF-TOKEN', token)

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: 'same-origin',
      redirect: 'manual',
    })
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor.')
  }

  if (!response.ok && response.type !== 'opaqueredirect') {
    const contentType = response.headers.get('content-type') ?? ''
    if (contentType.includes('application/json')) {
      const body = await response.json() as { message?: string; errors?: Record<string, string[]> }
      throw new ApiError(response.status, body?.message ?? `Error del servidor (${response.status}).`, body?.errors)
    }
    const text = (await response.text()).trim()
    throw new ApiError(
      response.status,
      text && text.length <= 200 ? text : `Error del servidor (${response.status}).`,
    )
  }
  if (response.type === 'opaqueredirect' || response.status === 204) return undefined as T
  const text = await response.text()
  return (text && response.headers.get('content-type')?.includes('application/json')
    ? JSON.parse(text) : text) as T
}

export async function prepareSession(): Promise<void> {
  await api('/login')
}

export interface Identity {
  persona_id: string
  tipos: number[]
  perfiles: string[]
}

export function getIdentity(): Promise<Identity> {
  return api('/micuenta')
}

export interface MyPersonData {
  per_codigo: string
  per_nombre: string | null
  per_segundonombre: string | null
  per_primerapellido: string | null
  per_segundoapellido: string | null
  per_tipoidentificacion: number | null
  per_identificacion: string | null
  per_genero: string | null
  per_fechanacimiento: string | null
  per_municipionacimiento: number | null
  per_nacionalidad: string | null
  per_otranacionalidad: string | null
  per_estado: string | null
  per_fechacreo: string | null
  per_fechamodifico: string | null
  per_personamodifico: string | null
}

export interface MyBasicData {
  dba_codigo: string | null
  dba_persona: string | null
  dba_estadocivil: number | null
  dba_rh: number | null
  dba_direccion: string | null
  dba_municipioresidencia: number | null
  dba_correo: string | null
  dba_telefono: string | null
  dba_celular: number | null
  dba_lugarexpedicion: string | null
  dba_eps: number | null
  dba_sisben: number | null
  dba_ocupacion: string | null
  dba_estrato: string | null
  dba_estado: number | null
}

export interface MyData {
  persona: MyPersonData | null
  datos_basicos: MyBasicData | null
}

export function getMyData(): Promise<MyData> {
  return api('/misdatos')
}

export interface FamilyMember {
  persona_id: string
  nombre: string | null
  primer_apellido: string | null
  segundo_apellido: string | null
  tipo_documento: number | null
  documento: string | null
  correo: string | null
  relacion: 'acudiente' | 'estudiante'
  principal: boolean
  parentesco: number | null
}

export interface MyFamily {
  persona_id: string
  familiares: FamilyMember[]
}

export function getMyFamily(): Promise<MyFamily> {
  return api('/mifamilia')
}

export interface MyDataPatch {
  direccion?: string | null
  telefono?: string | null
  celular?: number | null
  ocupacion?: string | null
  fecha_nacimiento?: string | null
}

export function updateMyData(patch: MyDataPatch): Promise<{ updated: boolean }> {
  return api('/misdatos', { method: 'PATCH', body: JSON.stringify(patch) })
}

export function loginAdmin(user: string, pswd: string): Promise<string> {
  return api('/acceso', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ user, pswd }),
  })
}

export function requestCode(tipo_documento: number, documento: string): Promise<{ challenge_id: string }> {
  return api('/solicitarcodigo', {
    method: 'POST',
    body: JSON.stringify({ tipo_documento, documento }),
  })
}

export function verifyCode(challenge_id: string, codigo: string): Promise<Identity> {
  return api('/verificarcodigo', {
    method: 'POST',
    body: JSON.stringify({ challenge_id, codigo }),
  })
}

export interface EnrollmentPayload {
  estudiante: {
    nombre: string
    primer_apellido: string
    segundo_apellido?: string
    tipo_documento: number
    documento: string
  }
  padres: Array<{
    tipo: 1 | 2
    principal: boolean
    nombre: string
    primer_apellido: string
    segundo_apellido?: string
    tipo_documento: number
    documento: string
    correo: string
  }>
}

export interface EnrollmentResult {
  estudiante_id: string
  padres_ids: string[]
}

export function registerEnrollment(data: EnrollmentPayload): Promise<EnrollmentResult> {
  return api('/altainscripcion', { method: 'POST', body: JSON.stringify(data) })
}

export type EnrollmentStage = 'registro_inicial' | 'inscrito' | 'prematriculado' | 'matriculado' | 'por_verificar'

export interface EnrollmentListItem {
  per_codigo: string
  per_nombre: string | null
  per_segundonombre: string | null
  per_primerapellido: string | null
  per_segundoapellido: string | null
  per_identificacion: string | null
  per_tipoidentificacion: number | null
  eni_estado: number | null
  eni_estadoproceso: number | null
  grupo_id: string | null
  etapa: EnrollmentStage
  semaforo: 'rojo' | 'amarillo' | 'verde' | 'por_verificar'
}

export interface EnrollmentList {
  vigencia: number | null
  vigencia_abierta: boolean
  data: EnrollmentListItem[]
  current_page: number
  last_page: number
  total: number
}

export function listEnrollments(
  params: { page?: number; estado?: EnrollmentStage; q?: string; vigencia?: number; seccion?: 'inscripcion' | 'prematricula' | 'matricula' } = {},
  signal?: AbortSignal,
): Promise<EnrollmentList> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') query.set(key, String(value))
  }
  return api(`/listadoinscripciones?${query}`, { signal })
}

export interface EnrollmentCalendar {
  ama_vigencia: number
  ama_estado: number
  ama_fechaapertura: string | null
}

export function listEnrollmentCalendars(): Promise<{ vigencias: EnrollmentCalendar[] }> {
  return api('/vigenciasmatricula')
}

export function changeEnrollmentCalendar(vigencia: number, accion: 'abrir' | 'cerrar'): Promise<{ vigencia: number; abierta: boolean }> {
  return api('/vigenciasmatricula', { method: 'POST', body: JSON.stringify({ vigencia, accion }) })
}

export interface ApplicantFile {
  vigencia: number | null
  vigencia_abierta: boolean
  edicion_habilitada: boolean
  motivo_bloqueo: string | null
  persona: MyPersonData | null
  datos_basicos: MyBasicData | null
  inscripcion: Record<string, string | number | null> | null
  estado: { eni_estado: number; eni_estadoproceso: number } | null
  matricula: Record<string, unknown> | null
  diagnostico_registrado: boolean | null
  faltantes_inscripcion_preliminares: string[]
  catalogos?: {
    grados: { codigo: string; nombre: string }[]
    departamentos: { codigo: string; nombre: string }[]
    parentescos: { codigo: string; nombre: string }[]
    municipios?: { codigo: string; nombre: string }[]
  }
  recomendacion?: { rec_motivoeleccion: string | null } | null
  estudios?: Record<string, string | number | null>[]
}

export function getApplicantFile(id: string): Promise<ApplicantFile> {
  return api(`/expedienteaspirante?${new URLSearchParams({ estudiante_id: id })}`)
}

export function updateApplicantFile(id: string, patch: Record<string, unknown>): Promise<{ updated: boolean }> {
  return api('/expedienteaspirante', { method: 'PATCH', body: JSON.stringify({ estudiante_id: id, ...patch }) })
}

export function getEnrollmentMunicipalities(id: string, department: string): Promise<{ municipios: { codigo: string; nombre: string }[] }> {
  return api(`/expedienteaspirante?${new URLSearchParams({ estudiante_id: id, catalogo: 'municipios', departamento_id: department })}`)
}

export function declareGuardianRelationship(estudiante_id: string, tipo: 1 | 2): Promise<{ vinculado: boolean }> {
  const data = { estudiante_id, tipo }
  return api('/expedienteaspirante', { method: 'POST', body: JSON.stringify(data) })
}

export interface PreEnrollmentParent {
  rol: number
  per_codigo: string
  per_identificacion: string | null
  per_tipoidentificacion: number | null
  per_nombre: string | null
  per_segundonombre: string | null
  per_primerapellido: string | null
  per_segundoapellido: string | null
  dba_correo: string | null
  dba_celular: string | number | null
}

export interface PreEnrollmentData {
  vigencia: number
  edicion_habilitada: boolean
  cerrada: boolean
  estado: { eni_estado: number; eni_estadoproceso: number } | null
  estudiante: {
    per_codigo: string
    per_tipoidentificacion: number | null
    per_identificacion: string | null
    per_nombre: string | null
    per_segundonombre: string | null
    per_primerapellido: string | null
    per_segundoapellido: string | null
    per_genero: string | null
    dba_direccion: string | null
    dba_lugarexpedicion: string | null
  } | null
  matricula: { dma_fechamatricula: string | null; dma_gradoingresar: string | number | null } | null
  padres: PreEnrollmentParent[]
}

export function getPreEnrollment(id: string): Promise<PreEnrollmentData> {
  return api(`/expedienteprematricula?${new URLSearchParams({ estudiante_id: id })}`)
}

export function savePreEnrollmentStudent(id: string, data: Record<string, string | number | null>): Promise<{ updated: boolean }> {
  return api('/expedienteprematricula', { method: 'PATCH', body: JSON.stringify({ estudiante_id: id, ...data }) })
}

export function savePreEnrollmentParent(id: string, data: { padre_id: string } & Record<string, string | null>): Promise<{ updated: boolean }> {
  return api('/expedienteprematricula', { method: 'POST', body: JSON.stringify({ action: 'save_parent', estudiante_id: id, ...data }) })
}

export function linkPreEnrollmentParent(id: string, data: { tipo: 1 | 2; identificacion: string; tipo_identificacion?: number }): Promise<{ padre_id: string; rol: number }> {
  return api('/expedienteprematricula', { method: 'POST', body: JSON.stringify({ action: 'link_parent', estudiante_id: id, ...data }) })
}

export function closePreEnrollment(id: string): Promise<{ closed: boolean }> {
  return api('/expedienteprematricula', { method: 'POST', body: JSON.stringify({ action: 'close', estudiante_id: id }) })
}

export type SupplementResource = 'familiares_no_convive' | 'personas_referencia' | 'personas_retiro' | 'patologias_ninio' | 'razon_eleccion' | 'tipo_union_familiar'

export interface SupplementData {
  vigencia: number
  edicion_habilitada: boolean
  data: Record<string, string | number | null>[]
  opciones: { codigo: string; nombre: string }[]
}

export function getEnrollmentSupplement(id: string, resource: SupplementResource): Promise<SupplementData> {
  return api(`/complementomatricula?${new URLSearchParams({ estudiante_id: id, resource })}`)
}

export function saveEnrollmentSupplement(id: string, resource: SupplementResource, data: Record<string, string | number | null>, recordId?: string): Promise<{ id: string }> {
  return api('/complementomatricula', { method: 'PATCH', body: JSON.stringify({ estudiante_id: id, resource, ...(recordId ? { id: recordId } : {}), data }) })
}

export interface ParentEnrollmentData {
  dpa_vive: string | null
  dpa_cargo: string | null
  dpa_empresa: string | null
  dpa_direccionoficina: string | null
  dpa_telefonooficina: string | null
  dpa_niveleducativo: string | null
}

export function getParentEnrollment(): Promise<ParentEnrollmentData | null> {
  return api('/misdatospadre')
}

export function updateParentEnrollment(patch: Record<string, string | number | null>): Promise<{ updated: boolean }> {
  return api('/misdatospadre', { method: 'PATCH', body: JSON.stringify(patch) })
}

export function getMarriageDeclaration(id: string): Promise<{ matrimonio_aplica: boolean | null; vigencia: number }> {
  return api(`/misdatospadre?${new URLSearchParams({ estudiante_id: id })}`)
}

export function declareMarriageNotApplicable(id: string): Promise<{ matrimonio_aplica: boolean }> {
  return api('/misdatospadre', { method: 'PATCH', body: JSON.stringify({ estudiante_id: id, matrimonio_aplica: false }) })
}

export type EnrollmentReviewAction = 'validar_inscripcion' | 'rechazar_inscripcion' | 'validar_prematricula' | 'rechazar_prematricula' | 'asignar_grupo'
export interface EnrollmentReview {
  vigencia: number
  estado: { eni_estado: number; eni_estadoproceso: number } | null
  inscripcion: string | null
  prematricula: string | null
  faltantes_inscripcion_preliminares: string[]
  grupos: { gru_codigo: string; gru_grado: string; gru_nombre: string }[]
}

export function getEnrollmentReview(id: string): Promise<EnrollmentReview> {
  return api(`/revisioninscripciones?${new URLSearchParams({ estudiante_id: id })}`)
}

export function reviewEnrollment(data: {
  estudiante_id: string
  accion: EnrollmentReviewAction
  motivo?: string
  grado_id?: string
  grupo_id?: string
}): Promise<{ updated: boolean }> {
  return api('/revisioninscripciones', { method: 'POST', body: JSON.stringify(data) })
}

export type MedicalData = Record<string, string | number | null> | null

export function getMedicalRecord(id: string): Promise<MedicalData> {
  return api(`/fichamedicaaspirante?${new URLSearchParams({ estudiante_id: id })}`)
}

export function updateMedicalRecord(id: string, patch: Record<string, string | number | null>): Promise<{ updated: boolean }> {
  return api('/fichamedicaaspirante', { method: 'PATCH', body: JSON.stringify({ estudiante_id: id, ...patch }) })
}

export function logout(): Promise<void> {
  return api('/salir', { method: 'POST' })
}

export function registerPerson(data: {
  nombre: string
  primer_apellido: string
  identificacion: string
  tipo_identificacion: number
  correo?: string
}): Promise<{ per_codigo: string }> {
  return api('/crudregistropersona', { method: 'POST', body: JSON.stringify(data) })
}

export function classifyStudent(persona_id: string): Promise<{ tipo: number }> {
  return api('/clasificarpersona', {
    method: 'PUT',
    body: JSON.stringify({ persona_id, tipo: 5 }),
  })
}

export interface VisualTheme {
  primary: string
  secondary: string
  tertiary: string
}

export interface VisualSettingsResponse {
  theme: VisualTheme
  defaults: VisualTheme
  can_edit: boolean
  logo_url?: string | null
  institution_name?: string | null
}

export function getVisualSettings(): Promise<VisualSettingsResponse> {
  return api('/configuracionvisual')
}

export interface VisualSettingsUpdate extends VisualTheme {
  institution_name?: string | null
}

export function updateVisualSettings(payload: VisualSettingsUpdate): Promise<{ theme: VisualTheme; updated: boolean; logo_url?: string | null; institution_name?: string | null }> {
  return api('/configuracionvisual', { method: 'PUT', body: JSON.stringify(payload) })
}

export function uploadInstitutionLogo(file: File): Promise<{ logo_url: string | null; updated: boolean }> {
  const form = new FormData()
  form.append('logo', file)
  return api('/configuracionlogo', { method: 'POST', body: form })
}

export function deleteInstitutionLogo(): Promise<{ logo_url: string | null; updated: boolean }> {
  return api('/configuracionlogo', { method: 'DELETE' })
}
