<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDemoStore } from '@/stores/demo'
import AppIcon from '@/components/ui/AppIcon.vue'
import Avatar from '@/components/ui/Avatar.vue'
import { logout as logoutApi } from '@/lib/api'
import { homeFor, isPortalRole, session, setIdentity } from '@/stores/session'
import { branding, resolveLogoSrc } from '@/lib/branding'
import {
  clearAccount,
  displayName,
  email as accountEmail,
  roleLabel as accountRoleLabel,
} from '@/stores/account'
import { clearEnrolledStudents } from '@/stores/students'

const route = useRoute()
const router = useRouter()
const { state, openSidebar, closePanels, endSession, toggleNotifications, toggleUserMenu, showToast } =
  useDemoStore()

const search = ref('')

const anyPanelOpen = computed(() => state.notificationsOpen || state.userMenuOpen)
const pageTitle = computed(() => (route.meta.title as string) || 'Schola-Web')
const section = computed(() => (route.meta.section as string) || '')
const realSession = computed(() => Boolean(session.identity))
const isPortal = computed(() => realSession.value && isPortalRole())
const home = computed(() => (realSession.value ? homeFor() : '/login'))
const userName = computed(() => (realSession.value ? displayName.value : 'Invitado'))
const userRole = computed(() => (realSession.value ? accountRoleLabel.value : 'Sin sesión'))
const userEmail = computed(() => (realSession.value ? accountEmail.value : ''))

function submitSearch() {
  if (!search.value.trim()) return
  showToast('Búsqueda no disponible', 'El buscador global aún no está conectado.', 'info')
  search.value = ''
}

function openProfile() {
  closePanels()
  if (!realSession.value) {
    router.push('/login')
    return
  }
  if (isPortal.value) router.push('/portal/perfil')
  else if (accountRoleLabel.value === 'Administrador') router.push('/admin/estudiantes')
  else showToast('Perfil del docente', 'Esta vista estará disponible próximamente.', 'info')
}

function openPreferences() {
  closePanels()
  if (!realSession.value) {
    router.push('/login')
    return
  }
  if (accountRoleLabel.value === 'Administrador') router.push('/admin/configuracion')
  else if (isPortal.value) router.push('/portal/perfil')
  else showToast('Preferencias', 'Configuración visual disponible próximamente.', 'info')
}

async function logout() {
  closePanels()
  if (session.identity) {
    try {
      await logoutApi()
    } catch {
      showToast('No se pudo cerrar sesión', 'Vuelve a intentarlo antes de abandonar el equipo.', 'error')
      return
    }
    setIdentity(null)
    clearAccount()
  }
  clearEnrolledStudents()
  endSession()
  router.push('/login')
}
</script>

<template>
  <header class="app-topbar sticky top-0 z-30 border-b border-outline-variant/50 bg-background/90 backdrop-blur-md">
    <div class="flex h-16 items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
      <div class="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-low hover:text-on-surface lg:hidden"
          aria-label="Abrir menú"
          @click="openSidebar"
        >
          <AppIcon name="menu" :size="22" />
        </button>

        <RouterLink :to="home" class="flex items-center gap-2 lg:hidden">
          <div class="flex h-8 w-8 items-center justify-center overflow-hidden rounded-[10px]" :class="resolveLogoSrc(branding.logoUrl) ? 'bg-white border border-outline-variant/40' : 'gradient-primary text-white'">
            <img v-if="resolveLogoSrc(branding.logoUrl)" :src="resolveLogoSrc(branding.logoUrl)!" alt="Logo institucional" class="h-full w-full object-contain p-0.5" />
            <AppIcon v-else name="school" :size="18" filled />
          </div>
          <span class="font-display text-lg font-semibold text-on-surface">Schola-Web</span>
        </RouterLink>

        <div class="hidden min-w-0 items-center gap-2 text-[12px] lg:flex">
          <span class="text-on-surface-variant">{{ section }}</span>
          <AppIcon name="chevron_right" :size="15" class="text-outline" />
          <span class="truncate font-semibold text-on-surface">{{ pageTitle }}</span>
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <form class="relative hidden w-[210px] xl:block" @submit.prevent="submitSearch">
          <AppIcon name="search" :size="18" class="absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
          <input
            v-model="search"
            type="search"
            class="h-9 w-full rounded-full border border-outline-variant/60 bg-white/80 pl-9 pr-3 text-xs text-on-surface outline-none transition placeholder:text-outline focus:border-primary/40 focus:ring-4 focus:ring-primary/5"
            placeholder="Buscar estudiante, curso..."
            aria-label="Buscar"
          />
        </form>

        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-low hover:text-on-surface xl:hidden"
          aria-label="Buscar"
          @click="showToast('Búsqueda no disponible', 'El buscador global aún no está conectado.', 'info')"
        >
          <AppIcon name="search" :size="20" />
        </button>

        <div class="relative">
          <button
            type="button"
            class="relative flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-low hover:text-on-surface"
            :aria-expanded="state.notificationsOpen"
            aria-label="Notificaciones"
            @click.stop="toggleNotifications"
          >
            <AppIcon name="notifications" :size="20" />
          </button>

          <Transition name="page">
            <div
              v-if="state.notificationsOpen"
              class="absolute right-0 top-11 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-outline-variant/60 bg-white shadow-float"
            >
              <div class="flex items-center justify-between gap-3 border-b border-outline-variant/50 px-4 py-3.5">
                <p class="text-sm font-semibold text-on-surface">Notificaciones</p>
              </div>
              <div class="px-4 py-8 text-center">
                <div class="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-surface-low text-outline">
                  <AppIcon name="notifications_off" :size="22" />
                </div>
                <p class="text-[12px] font-semibold text-on-surface">Sin notificaciones</p>
                <p class="mt-1 text-[10.5px] leading-4 text-on-surface-variant">
                  Cuando la institución registre avisos aparecerán aquí.
                </p>
              </div>
            </div>
          </Transition>
        </div>

        <div class="relative">
          <button
            type="button"
            class="flex items-center gap-2 rounded-full p-0.5 transition hover:opacity-80 focus-ring"
            :aria-expanded="state.userMenuOpen"
            aria-label="Menú de usuario"
            @click.stop="toggleUserMenu"
          >
            <Avatar :name="userName" :size="32" />
          </button>

          <Transition name="page">
            <div
              v-if="state.userMenuOpen"
              class="absolute right-0 top-11 z-50 w-[264px] overflow-hidden rounded-2xl border border-outline-variant/60 bg-white shadow-float"
            >
              <div class="flex items-center gap-3 border-b border-outline-variant/50 bg-surface-low/50 px-4 py-4">
                <Avatar :name="userName" :size="42" />
                <div class="min-w-0">
                  <p class="truncate text-[13px] font-semibold text-on-surface">{{ userName }}</p>
                  <p class="truncate text-[10.5px] text-on-surface-variant">{{ userRole }}</p>
                  <p v-if="userEmail" class="mt-0.5 truncate text-[9.5px] text-outline">{{ userEmail }}</p>
                </div>
              </div>
              <div class="p-1.5">
                <button class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] text-on-surface-variant transition hover:bg-surface-low hover:text-on-surface" @click="openProfile">
                  <AppIcon name="person" :size="18" />
                  Mi perfil
                </button>
                <button class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] text-on-surface-variant transition hover:bg-surface-low hover:text-on-surface" @click="openPreferences">
                  <AppIcon name="settings" :size="18" />
                  Preferencias
                </button>
                <button class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] text-on-surface-variant transition hover:bg-surface-low hover:text-on-surface" @click="showToast('Centro de ayuda', 'Documentación y soporte de Schola-Web.', 'info')">
                  <AppIcon name="help" :size="18" />
                  Centro de ayuda
                </button>
              </div>
              <div class="border-t border-outline-variant/50 p-1.5">
                <button class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] font-medium text-error transition hover:bg-error-soft/50" @click="logout">
                  <AppIcon name="logout" :size="18" />
                  Cerrar sesión
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>

    <div v-if="anyPanelOpen" class="fixed inset-0 z-20" @click="closePanels" />
  </header>
</template>
