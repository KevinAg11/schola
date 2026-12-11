import type { AttendanceStatus, RiskLevel, Role } from '@/types'

export function formatCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('es-CO').format(value)
}

export function formatDateLong(date: Date): string {
  return new Intl.DateTimeFormat('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatDateShort(date: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
  }).format(new Date(`${date}T12:00:00`))
}

export function formatDateNumeric(date: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`))
}

export function formatDateMonth(date: Date): string {
  return new Intl.DateTimeFormat('es-CO', {
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export function firstName(name: string): string {
  return name.split(' ')[0]
}

export function roleLabel(role: Role): string {
  return role === 'admin' ? 'Administrador' : role === 'teacher' ? 'Docente' : 'Acudiente'
}

export function roleHome(role: Role): string {
  return role === 'admin' ? '/admin' : role === 'teacher' ? '/docente' : '/portal'
}

export function attendanceLabel(status: AttendanceStatus): string {
  return {
    present: 'Presente',
    absent: 'Ausente',
    late: 'Retardo',
    excused: 'Justificado',
  }[status]
}

export function attendanceTone(status: AttendanceStatus): string {
  return {
    present: 'success',
    absent: 'error',
    late: 'warning',
    excused: 'info',
  }[status]
}

export function gradeTone(average: number | null): 'success' | 'primary' | 'warning' | 'error' | 'neutral' {
  if (average === null) return 'neutral'
  if (average >= 4.5) return 'success'
  if (average >= 4.0) return 'primary'
  if (average >= 3.5) return 'warning'
  return 'error'
}

export function riskLabel(risk: RiskLevel): string {
  return risk === 'low' ? 'Bajo' : risk === 'medium' ? 'Medio' : 'Alto'
}

export function clamp(value: number, min = 1, max = 5): number {
  return Math.min(max, Math.max(min, value))
}
