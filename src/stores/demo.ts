import { reactive } from 'vue'
import type { Role, Toast, ToastType } from '@/types'

/**
 * Estado exclusivamente visual de la aplicación (menús, sidebar y toasts).
 * Los datos de personas, estudiantes y notificaciones ya no viven aquí:
 * provienen de la sesión real o de los módulos conectados al backend.
 */
const state = reactive({
  role: 'admin' as Role,
  loggedIn: false,
  sidebarOpen: false,
  notificationsOpen: false,
  userMenuOpen: false,
  roleMenuOpen: false,
  toasts: [] as Toast[],
})

let toastCounter = 0

export function useDemoStore() {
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
    setRole,
    startSession,
    endSession,
    openSidebar,
    closeSidebar,
    closePanels,
    toggleNotifications,
    toggleUserMenu,
    toggleRoleMenu,
    showToast,
    dismissToast,
  }
}
