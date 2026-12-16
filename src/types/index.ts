export type Role = 'admin' | 'teacher' | 'portal'

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused'

export type RiskLevel = 'low' | 'medium' | 'high'

export type ToastType = 'success' | 'info' | 'warning' | 'error'

export interface SessionUser {
  name: string
  roleLabel: string
  email: string
  initials: string
  detail?: string
}

export interface Student {
  id: string
  firstName: string
  lastName: string
  grade: string
  section: string
  guardian: string
  guardianPhone: string
  email: string
  phone: string
  document: string
  birthDate: string
  address: string
  eps: string
  average: number
  attendance: number
  status: 'Activo' | 'En observación' | 'Retirado'
  risk: RiskLevel
  joinDate: string
  observations: string
}

export interface Course {
  id: string
  grade: string
  section: string
  director: string
  students: number
  subjects: number
  average: number
  attendance: number
  progress: number
  nextClass: string
  schedule: string
  accent: string
}

export interface Subject {
  id: string
  name: string
  teacher: string
  average: number
  icon: string
  color: string
  softColor: string
}

export interface GradeRow {
  id: string
  studentId: string
  name: string
  notes: Array<number | null>
  average: number | null
}

export interface SubjectGrade {
  id: string
  subject: string
  teacher: string
  icon: string
  color: string
  softColor: string
  p1: number
  p2: number
  p3: number
  average: number
  trend: 'up' | 'down' | 'stable'
}

export interface AttendanceRecord {
  date: string
  status: AttendanceStatus
  note?: string
}

export interface CalendarEvent {
  id: string
  title: string
  date: string
  endDate?: string
  time: string
  type: 'academic' | 'family' | 'meeting' | 'holiday' | 'sports' | 'security'
  location: string
  audience: string
  description: string
}

export interface Message {
  id: string
  from: 'me' | 'them'
  text: string
  time: string
  read?: boolean
}

export interface Conversation {
  id: string
  name: string
  role: string
  subject: string
  preview: string
  time: string
  unread: number
  messages: Message[]
}

export interface TaskItem {
  id: string
  title: string
  subject: string
  icon: string
  color: string
  softColor: string
  dueDate: string
  status: 'Pendiente' | 'En progreso' | 'Entregada' | 'Calificada'
  progress: number
  description: string
  teacher: string
  submissions?: number
  total?: number
  grade?: number
}

export interface Invoice {
  id: string
  concept: string
  student: string
  grade: string
  amount: number
  dueDate: string
  status: 'Pagada' | 'Pendiente' | 'Vencida'
  method?: string
}

export interface NotificationItem {
  id: string
  title: string
  detail: string
  time: string
  icon: string
  tone: 'primary' | 'success' | 'warning' | 'error'
  read: boolean
}

export interface Toast {
  id: number
  title: string
  message?: string
  type: ToastType
}

export interface NavItem {
  label: string
  to: string
  icon: string
  badge?: string
  child?: boolean
}

export interface NavGroup {
  label: string
  items: NavItem[]
}
