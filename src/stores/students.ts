import { reactive } from 'vue'

/**
 * Inscripciones confirmadas durante la sesión actual del navegador.
 * Los registros ya quedaron guardados en el backend y pueden iniciar sesión,
 * pero el listado institucional persistente aún no está integrado.
 */
export interface EnrolledStudent {
  estudianteId: string
  nombre: string
  primerApellido: string
  segundoApellido: string
  tipoDocumento: number
  documento: string
  guardianNombre: string
  guardianParentesco: 'Padre' | 'Madre'
  guardianCorreo: string
  createdAt: number
}

export const enrolledStudents = reactive<EnrolledStudent[]>([])

export function addEnrolledStudent(student: Omit<EnrolledStudent, 'createdAt'>): EnrolledStudent {
  const record: EnrolledStudent = { ...student, createdAt: Date.now() }
  enrolledStudents.unshift(record)
  return record
}

export function clearEnrolledStudents(): void {
  enrolledStudents.splice(0, enrolledStudents.length)
}

export function fullName(person: { nombre: string; primerApellido: string; segundoApellido?: string }): string {
  return [person.nombre, person.primerApellido, person.segundoApellido]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(' ')
}
