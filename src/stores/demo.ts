import { computed, reactive } from 'vue'
import type { Role, Student, Toast, ToastType } from '@/types'
import { notifications as seedNotifications, sessionUsers, students as seedStudents } from '@/mocks/data'

const state = reactive({
  role: 'admin' as Role,
  loggedIn: false,
  sidebarOpen: false,
  notificationsOpen: false,
  userMenuOpen: false,
  roleMenuOpen: false,
  toasts: [] as Toast[],
  students: seedStudents.map((student) => ({ ...student })) as Student[],
  notifications: seedNotifications.map((notification) => ({ ...notification })),
})

let toastCounter = 0

export function useDemoStore() {
  const currentUser = computed(() => sessionUsers[state.role])
  const unreadNotifications = computed(() => state.notifications.filter((item) => !item.read).length)

  function setRole(role: Role) {
    state.role = role
    closePanels()
  }

  function startSession(role: Role) {
    state.role = role
    state.loggedIn = true
    closePanels()
  }

  function endSession() {
    state.loggedIn = false
    closePanels()
  }

  function openSidebar() {
    state.sidebarOpen = true
  }

  function closeSidebar() {
    state.sidebarOpen = false
  }

  function closePanels() {
    state.sidebarOpen = false
    state.notificationsOpen = false
    state.userMenuOpen = false
    state.roleMenuOpen = false
  }

  function toggleNotifications() {
    state.notificationsOpen = !state.notificationsOpen
    state.userMenuOpen = false
    state.roleMenuOpen = false
  }

  function toggleUserMenu() {
    state.userMenuOpen = !state.userMenuOpen
    state.notificationsOpen = false
    state.roleMenuOpen = false
  }

  function toggleRoleMenu() {
    state.roleMenuOpen = !state.roleMenuOpen
    state.notificationsOpen = false
    state.userMenuOpen = false
  }

  function markNotificationsRead() {
    state.notifications.forEach((notification) => {
      notification.read = true
    })
  }

  function addStudent(student: Student) {
    state.students.unshift(student)
  }

  function updateStudent(id: string, patch: Partial<Student>) {
    const student = state.students.find((item) => item.id === id)
    if (student) Object.assign(student, patch)
  }

  function showToast(title: string, message?: string, type: ToastType = 'success') {
    const id = ++toastCounter
    state.toasts.push({ id, title, message, type })
    window.setTimeout(() => dismissToast(id), 4200)
  }

  function dismissToast(id: number) {
    const index = state.toasts.findIndex((toast) => toast.id === id)
    if (index >= 0) state.toasts.splice(index, 1)
  }

  return {
    state,
    currentUser,
    unreadNotifications,
    setRole,
    startSession,
    endSession,
    openSidebar,
    closeSidebar,
    closePanels,
    toggleNotifications,
    toggleUserMenu,
    toggleRoleMenu,
    markNotificationsRead,
    addStudent,
    updateStudent,
    showToast,
    dismissToast,
  }
}
