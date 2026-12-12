import { reactive } from 'vue'
import { ApiError, getIdentity, type Identity } from '@/lib/api'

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
}

export function isAdmin(): boolean {
  return session.identity?.perfiles.includes('Administrador') ?? false
}
