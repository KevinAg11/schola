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
    const body = contentType.includes('application/json')
      ? await response.json() as { message?: string; errors?: Record<string, string[]> }
      : undefined
    throw new ApiError(response.status, body?.message ?? `Error del servidor (${response.status}).`, body?.errors)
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
