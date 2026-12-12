<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDemoStore } from '@/stores/demo'
import AppIcon from '@/components/ui/AppIcon.vue'
import Avatar from '@/components/ui/Avatar.vue'
import RoleSwitcher from './RoleSwitcher.vue'
import { logout as logoutApi } from '@/lib/api'
import { session, setIdentity } from '@/stores/session'

const route = useRoute()
const router = useRouter()
const {
  state,
  currentUser,
  unreadNotifications,
  openSidebar,
  closePanels,
  endSession,
  toggleNotifications,
  toggleUserMenu,
  markNotificationsRead,
  showToast,
} = useDemoStore()

const search = ref('')

const anyPanelOpen = computed(() => state.notificationsOpen || state.userMenuOpen || state.roleMenuOpen)
const pageTitle = computed(() => (route.meta.title as string) || 'Schola')
const section = computed(() => (route.meta.section as string) || '')
const isPortal = computed(() => state.role === 'portal')
const home = computed(() => (state.role === 'admin' ? '/admin' : state.role === 'teacher' ? '/docente' : '/portal'))

const toneClasses = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  error: 'bg-error-soft text-error',
}

function submitSearch() {
  if (!search.value.trim()) return
  showToast('Búsqueda simulada', `No hay backend conectado. Buscando “${search.value}”.`, 'info')
  search.value = ''
}

function openProfile() {
  closePanels()
  if (state.role === 'portal') router.push('/portal/perfil')
  else if (state.role === 'admin') router.push('/admin/estudiantes')
  else showToast('Perfil del docente', 'Esta vista hará parte de la siguiente iteración de la maqueta.', 'info')
}

function openPreferences() {
  closePanels()
  if (state.role === 'admin') router.push('/admin/configuracion')
  else if (state.role === 'portal') router.push('/portal/perfil')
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
  }
  endSession()
  router.push('/login')
}

function viewAllNotifications() {
  closePanels()
  showToast('Centro de notificaciones', 'Vista completa disponible en la siguiente iteración.', 'info')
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
          <div class="gradient-primary flex h-8 w-8 items-center justify-center rounded-[10px] text-white">
            <AppIcon name="school" :size="18" filled />
          </div>
          <span class="font-display text-lg font-semibold text-on-surface">Schola</span>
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
          @click="showToast('Búsqueda simulada', 'La búsqueda global estará disponible pronto.', 'info')"
        >
          <AppIcon name="search" :size="20" />
        </button>

        <RoleSwitcher v-if="!session.identity" />

        <div class="relative">
          <button
            type="button"
            class="relative flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-low hover:text-on-surface"
            :aria-expanded="state.notificationsOpen"
            aria-label="Notificaciones"
            @click.stop="toggleNotifications"
          >
            <AppIcon name="notifications" :size="20" />
            <span
              v-if="unreadNotifications"
              class="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-background bg-error px-0.5 text-[8px] font-bold text-white"
            >
              {{ unreadNotifications }}
            </span>
          </button>

          <Transition name="page">
            <div
              v-if="state.notificationsOpen"
              class="absolute right-0 top-11 z-50 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-outline-variant/60 bg-white shadow-float"
            >
              <div class="flex items-center justify-between gap-3 border-b border-outline-variant/50 px-4 py-3.5">
                <div>
                  <p class="text-sm font-semibold text-on-surface">Notificaciones</p>
                  <p class="text-[10.5px] text-on-surface-variant">{{ unreadNotifications }} sin leer</p>
                </div>
                <button class="text-[10.5px] font-semibold text-primary hover:underline" @click="markNotificationsRead">
                  Marcar leídas
                </button>
              </div>
              <div class="max-h-[340px] overflow-y-auto">
                <button
                  v-for="item in state.notifications"
                  :key="item.id"
                  class="flex w-full items-start gap-3 border-b border-outline-variant/30 px-4 py-3 text-left transition last:border-0 hover:bg-surface-low/60"
                  :class="!item.read ? 'bg-primary-soft/20' : ''"
                  @click="item.read = true"
                >
                  <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :class="toneClasses[item.tone]">
                    <AppIcon :name="item.icon" :size="18" />
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="flex items-start gap-2">
                      <span class="flex-1 text-[12px] font-semibold leading-4 text-on-surface">{{ item.title }}</span>
                      <span v-if="!item.read" class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    </span>
                    <span class="mt-0.5 block text-[10.5px] leading-4 text-on-surface-variant">{{ item.detail }}</span>
                    <span class="mt-1 block text-[9.5px] font-medium text-outline">{{ item.time }}</span>
                  </span>
                </button>
              </div>
              <button
                class="flex w-full items-center justify-center gap-1.5 border-t border-outline-variant/50 py-2.5 text-[11px] font-semibold text-primary transition hover:bg-surface-low"
                @click="viewAllNotifications"
              >
                Ver todas las notificaciones
                <AppIcon name="arrow_forward" :size="14" />
              </button>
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
            <Avatar :name="currentUser.name" :size="32" />
          </button>

          <Transition name="page">
            <div
              v-if="state.userMenuOpen"
              class="absolute right-0 top-11 z-50 w-[264px] overflow-hidden rounded-2xl border border-outline-variant/60 bg-white shadow-float"
            >
              <div class="flex items-center gap-3 border-b border-outline-variant/50 bg-surface-low/50 px-4 py-4">
                <Avatar :name="currentUser.name" :size="42" />
                <div class="min-w-0">
                  <p class="truncate text-[13px] font-semibold text-on-surface">{{ currentUser.name }}</p>
                  <p class="truncate text-[10.5px] text-on-surface-variant">{{ currentUser.roleLabel }}</p>
                  <p v-if="isPortal && currentUser.detail" class="mt-0.5 truncate text-[9.5px] font-medium text-primary">{{ currentUser.detail }}</p>
                </div>
              </div>
              <div class="p-1.5">
                <button class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] text-on-surface-variant transition hover:bg-surface-low hover:text-on-surface" @click="openProfile">
                  <AppIcon name="person" :size="18" />
                  {{ isPortal ? 'Perfil del estudiante' : 'Mi perfil' }}
                </button>
                <button class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] text-on-surface-variant transition hover:bg-surface-low hover:text-on-surface" @click="openPreferences">
                  <AppIcon name="settings" :size="18" />
                  Preferencias
                </button>
                <button class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[12px] text-on-surface-variant transition hover:bg-surface-low hover:text-on-surface" @click="showToast('Centro de ayuda', 'Documentación y soporte de la maqueta.', 'info')">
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
