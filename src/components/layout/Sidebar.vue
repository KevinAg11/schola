<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDemoStore } from '@/stores/demo'
import { logout as logoutRequest } from '@/lib/api'
import { homeFor, session, setIdentity } from '@/stores/session'
import { clearAccount, displayName, role as accountRole, roleLabel } from '@/stores/account'
import { clearEnrolledStudents } from '@/stores/students'
import { navByRole, portalNavByAccountRole } from '@/lib/navigation'
import { branding, resolveLogoSrc } from '@/lib/branding'
import AppIcon from '@/components/ui/AppIcon.vue'
import Avatar from '@/components/ui/Avatar.vue'

const route = useRoute()
const router = useRouter()
const { state, closeSidebar, endSession, showToast } = useDemoStore()

const groups = computed(() => {
  if (session.identity && (accountRole.value === 'student' || accountRole.value === 'guardian')) {
    return portalNavByAccountRole[accountRole.value]
  }
  return navByRole[state.role]
})
const home = computed(() => (session.identity ? homeFor() : '/login'))
const realSession = computed(() => Boolean(session.identity))
const userName = computed(() => (realSession.value ? displayName.value : 'Invitado'))
const userRole = computed(() => (realSession.value ? roleLabel.value : 'Sin sesión'))
const effectiveRole = computed(() => (realSession.value ? accountRole.value : state.role))

function isActive(to: string) {
  if (to === '/admin' || to === '/docente' || to === '/portal') return route.path === to
  return route.path === to || route.path.startsWith(`${to}/`)
}

async function logout() {
  closeSidebar()
  try {
    await logoutRequest()
  } catch {
    // La sesión pudo haber expirado; igualmente se limpia el estado local.
  }
  setIdentity(null)
  clearAccount()
  clearEnrolledStudents()
  endSession()
  router.push('/login')
}

function goToSettings() {
  closeSidebar()
  if (effectiveRole.value === 'admin') router.push('/admin/configuracion')
  else if (effectiveRole.value === 'student' || effectiveRole.value === 'guardian') router.push('/portal/perfil')
  else showToast('Preferencias', 'Esta opción estará disponible próximamente.', 'info')
}
</script>

<template>
  <div
    v-if="state.sidebarOpen"
    class="fixed inset-0 z-40 bg-on-surface/35 backdrop-blur-[2px] lg:hidden"
    @click="closeSidebar"
  />

  <aside
    class="app-sidebar fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-outline-variant/50 bg-white shadow-sidebar transition-transform duration-300 lg:translate-x-0"
    :class="state.sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
  >
    <div class="flex items-center justify-between gap-3 px-5 pb-4 pt-5">
      <RouterLink :to="home" class="flex min-w-0 items-center gap-3" @click="closeSidebar">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[13px] shadow-sm" :class="resolveLogoSrc(branding.logoUrl) ? 'bg-white border border-outline-variant/40' : 'gradient-primary text-white'">
          <img v-if="resolveLogoSrc(branding.logoUrl)" :src="resolveLogoSrc(branding.logoUrl)!" alt="Logo institucional" class="h-full w-full object-contain p-1" />
          <AppIcon v-else name="school" :size="22" filled />
        </div>
        <div class="min-w-0">
          <p class="font-display text-[22px] font-semibold leading-none tracking-[-0.02em] text-on-surface">Schola-Web</p>
          <p class="mt-1 truncate text-[10px] font-medium uppercase tracking-[0.1em] text-on-surface-variant">
            Sistema escolar
          </p>
        </div>
      </RouterLink>
      <button
        type="button"
        class="rounded-full p-2 text-outline transition hover:bg-surface-low hover:text-on-surface lg:hidden"
        aria-label="Cerrar menú"
        @click="closeSidebar"
      >
        <AppIcon name="close" :size="20" />
      </button>
    </div>

    <div v-if="realSession" class="mx-3 mb-4 rounded-xl border border-primary/20 bg-primary-soft/50 p-3">
      <div class="flex items-center gap-2.5">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
          <AppIcon name="verified_user" :size="18" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-[12px] font-semibold text-on-surface">Sesión verificada</p>
          <p class="text-[10px] text-on-surface-variant">{{ userRole }} · acceso con código</p>
        </div>
      </div>
    </div>

    <div v-else class="mx-3 mb-4 rounded-xl border border-outline-variant/50 bg-surface-low/70 p-3">
      <div class="flex items-center gap-2.5">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
          <AppIcon name="account_balance" :size="18" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-[12px] font-semibold text-on-surface">Schola-Web</p>
          <p class="text-[10px] text-on-surface-variant">Plataforma escolar</p>
        </div>
      </div>
    </div>

    <nav class="flex-1 overflow-y-auto px-3 pb-3 scrollbar-none">
      <div v-for="group in groups" :key="group.label" class="mb-5">
        <p class="mb-2 px-3.5 text-[9.5px] font-bold uppercase tracking-[0.13em] text-outline">{{ group.label }}</p>
        <ul class="space-y-0.5">
          <li v-for="item in group.items" :key="item.to">
            <RouterLink
              :to="item.to"
              class="nav-link"
              :class="[isActive(item.to) ? 'nav-link-active' : '', item.child ? 'ml-4 !text-[11px]' : '']"
              @click="closeSidebar"
            >
              <AppIcon :name="item.icon" :size="20" :filled="isActive(item.to)" />
              <span class="flex-1 truncate">{{ item.label }}</span>
              <span
                v-if="item.badge"
                class="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold"
                :class="isActive(item.to) ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant'"
              >
                {{ item.badge }}
              </span>
            </RouterLink>
          </li>
        </ul>
      </div>

      <div v-if="!realSession" class="mx-1 mt-1 overflow-hidden rounded-2xl bg-gradient-to-br from-primary-soft to-secondary-soft p-4">
        <div class="flex items-start gap-3">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/80 text-primary">
            <AppIcon name="lock" :size="17" />
          </div>
          <div>
            <p class="text-[12px] font-semibold text-on-surface">Sesión no iniciada</p>
            <p class="mt-1 text-[10.5px] leading-4 text-on-surface-variant">
              Ingresa con tu documento para ver la información registrada.
            </p>
          </div>
        </div>
      </div>
    </nav>

    <div class="border-t border-outline-variant/50 p-3">
      <div class="rounded-2xl bg-surface-low/80 p-2.5">
        <div class="flex items-center gap-2.5">
          <Avatar :name="userName" :size="36" status="online" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-[12px] font-semibold text-on-surface">{{ userName }}</p>
            <p class="truncate text-[10px] text-on-surface-variant">{{ userRole }}</p>
          </div>
          <button
            type="button"
            class="rounded-full p-1.5 text-outline transition hover:bg-white hover:text-on-surface"
            aria-label="Opciones de cuenta"
            @click="goToSettings"
          >
            <AppIcon name="more_horiz" :size="18" />
          </button>
        </div>
        <div class="mt-2 flex items-center gap-1.5 border-t border-outline-variant/40 pt-2">
          <button
            type="button"
            class="flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[10.5px] font-medium text-on-surface-variant transition hover:bg-white hover:text-on-surface"
            @click="goToSettings"
          >
            <AppIcon name="settings" :size="15" />
            Ajustes
          </button>
          <button
            type="button"
            class="flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[10.5px] font-medium text-error/80 transition hover:bg-error-soft/60 hover:text-error"
            @click="logout"
          >
            <AppIcon name="logout" :size="15" />
            Salir
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>
