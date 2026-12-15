import { reactive } from 'vue'
import { ApiError, getIdentity, getVisualSettings, type Identity } from '@/lib/api'
import { applyTheme, cacheTheme, sanitizeTheme } from '@/lib/theme'
import { setLogoUrl } from '@/lib/branding'

export const session = reactive<{
  identity: Identity | null
  checked: boolean
}>({ identity: null, checked: false })

let pending: Promise<void> | null = null

export function restoreSession(): Promise<void> {
  if (session.checked) return Promise.resolve()
  if (!pending) {
    pending = getIdentity()
      .then((identity) => { session.identity = identity })
      .catch((error: unknown) => {
        if (!(error instanceof ApiError && error.status === 401)) {
          // Sin conexión no se concede acceso; se puede reintentar al volver a ingresar.
          session.identity = null
        }
      })
      .finally(() => {
        session.checked = true
        pending = null
      })
  }
  return pending
}

export function setIdentity(identity: Identity | null): void {
  session.identity = identity
  session.checked = true
  // Refresh visual settings when a session is established (covers fresh login).
  if (identity) {
    void getVisualSettings()
      .then((res) => {
        const theme = sanitizeTheme(res.theme)
        applyTheme(theme)
        cacheTheme(theme)
        if (res.logo_url !== undefined) setLogoUrl(res.logo_url ?? null)
      })
      .catch(() => {})
  }
}

export function isAdmin(): boolean {
  return session.identity?.perfiles.includes('Administrador') ?? false
}

export type SessionRole = 'admin' | 'student' | 'guardian' | 'teacher' | 'unknown'

export function roleFor(identity: Identity | null = session.identity): SessionRole {
  if (!identity) return 'unknown'
  if (identity.perfiles.includes('Administrador')) return 'admin'
  if (identity.tipos.includes(5)) return 'student'
  if (identity.tipos.includes(4) || identity.tipos.includes(6)) return 'guardian'
  if (identity.tipos.includes(3)) return 'teacher'
  return 'unknown'
}

export function homeFor(identity: Identity | null = session.identity): string {
  const role = roleFor(identity)
  if (role === 'admin') return '/admin/estudiantes'
  if (role === 'student' || role === 'guardian') return '/portal'
  return '/mi-sesion'
}

export function isPortalRole(identity: Identity | null = session.identity): boolean {
  const role = roleFor(identity)
  return role === 'student' || role === 'guardian'
}
