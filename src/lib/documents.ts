export interface DocumentType {
  code: number
  label: string
  short: string
}

/**
 * Catálogo compartido entre la inscripción y el inicio de sesión.
 * El backend compara tipo + número de documento, así que ambos formularios
 * deben usar exactamente los mismos códigos.
 */
export const documentTypes: DocumentType[] = [
  { code: 1, label: 'Registro Civil', short: 'RC' },
  { code: 2, label: 'Tarjeta de Identidad', short: 'TI' },
  { code: 3, label: 'Cédula de Ciudadanía', short: 'CC' },
  { code: 4, label: 'Cédula de Extranjería', short: 'CE' },
  { code: 5, label: 'Pasaporte', short: 'PA' },
]

export function documentLabel(code: number | null | undefined): string {
  return documentTypes.find((type) => type.code === code)?.label ?? 'Sin tipo'
}

export function documentShort(code: number | null | undefined): string {
  return documentTypes.find((type) => type.code === code)?.short ?? '—'
}
