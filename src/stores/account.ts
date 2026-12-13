import { computed, reactive } from 'vue'
import {
  getMyData,
  getMyFamily,
  type FamilyMember,
  type MyData,
} from '@/lib/api'
import { roleFor, session } from '@/stores/session'

export const account = reactive({
  data: null as MyData | null,
  family: [] as FamilyMember[],
  loading: false,
  error: '',
  loadedFor: '',
})

function nameOf(parts: Array<string | null | undefined>): string {
  return parts
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(' ')
}

export const role = computed(() => roleFor())

export const displayName = computed(() => {
  const person = account.data?.persona
  const name = nameOf([
    person?.per_nombre,
    person?.per_segundonombre,
    person?.per_primerapellido,
    person?.per_segundoapellido,
  ])
  return name || 'Usuario'
})

export const roleLabel = computed(() => {
  switch (role.value) {
    case 'student':
      return 'Estudiante'
    case 'guardian':
      return 'Acudiente'
    case 'teacher':
      return 'Docente'
    case 'admin':
      return 'Administrador'
    default:
      return 'Usuario'
  }
})

export const documentNumber = computed(() => account.data?.persona?.per_identificacion ?? '')
export const documentType = computed(() => account.data?.persona?.per_tipoidentificacion ?? null)
export const ownEmail = computed(() => account.data?.datos_basicos?.dba_correo ?? '')

export const principalGuardian = computed(
  () =>
    account.family.find((member) => member.relacion === 'acudiente' && member.principal) ??
    account.family.find((member) => member.relacion === 'acudiente') ??
    null,
)

export const linkedStudent = computed(
  () => account.family.find((member) => member.relacion === 'estudiante') ?? null,
)

export const email = computed(() => ownEmail.value || principalGuardian.value?.correo || '')

export const portalStudentName = computed(() => {
  if (role.value === 'student') return displayName.value
  const student = linkedStudent.value
  if (!student) return 'el estudiante'
  return memberName(student) || 'el estudiante'
})

export function memberName(member: FamilyMember): string {
  return nameOf([member.nombre, member.primer_apellido, member.segundo_apellido])
}

export async function loadAccount(force = false): Promise<void> {
  const id = session.identity?.persona_id ?? ''
  if (!id) {
    clearAccount()
    return
  }
  if (!force && account.loadedFor === id) return
  if (account.loading) return

  account.loading = true
  account.error = ''
  try {
    const [data, family] = await Promise.all([
      getMyData(),
      getMyFamily().catch(() => null),
    ])
    if (session.identity?.persona_id !== id) return
    account.data = data
    account.family = family?.familiares ?? []
    account.loadedFor = id
  } catch (error) {
    if (session.identity?.persona_id !== id) return
    account.data = null
    account.family = []
    account.error =
      error instanceof Error ? error.message : 'No se pudieron cargar tus datos personales.'
  } finally {
    if (session.identity?.persona_id === id) account.loading = false
  }
}

export function clearAccount(): void {
  account.data = null
  account.family = []
  account.loading = false
  account.error = ''
  account.loadedFor = ''
}
