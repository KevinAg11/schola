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
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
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
