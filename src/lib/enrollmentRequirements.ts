export interface PendingItem {
  section: string
  label: string
  column: string | null
}

const labels: Record<string, string> = {
  per_identificacion: 'Número de documento',
  per_nombre: 'Nombre',
  per_primerapellido: 'Primer apellido',
  per_fechanacimiento: 'Fecha de nacimiento',
  per_nacionalidad: 'Nacionalidad',
  per_municipionacimiento: 'Municipio de nacimiento',
  dba_direccion: 'Dirección',
  dba_municipioresidencia: 'Municipio de residencia',
  dba_correo: 'Correo electrónico',
  dba_ocupacion: 'Ocupación',
  dba_celular: 'Celular',
  dpa_vive: '¿Vive?',
  dpa_niveleducativo: 'Nivel educativo',
  din_vivecon: '¿Con quién vive?',
  din_gradoingresar: 'Grado solicitado',
  din_estudiosanteriores: '¿Tiene estudios anteriores?',
  din_tienefamiliar: '¿Tiene familiares en el colegio?',
  din_parentesco: 'Parentesco',
  rec_motivoeleccion: 'Motivo de elección del colegio',
}

export function pendingEnrollment(items: string[], ownId?: string): PendingItem[] {
  return items.map((code) => {
    if (code === 'diagnostico') return { section: 'Psicología', label: 'Diagnóstico pendiente', column: null }
    if (code === 'padres') return { section: 'Familia', label: 'Falta vincular padre o madre', column: null }
    const parts = code.split('.')
    const isParent = parts[0] === 'padres'
    const column = parts.at(-1) ?? ''
    const section = isParent
      ? (parts[1] === ownId ? 'Mis datos' : 'Otro padre o madre')
      : parts[0] === 'inscripcion' ? 'Inscripción' : 'Aspirante'
    return { section, label: labels[column] ?? 'Dato pendiente de revisión', column }
  })
}
