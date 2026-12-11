<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { Role } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { roleHome, roleLabel } from '@/lib/format'
import AppIcon from '@/components/ui/AppIcon.vue'

const router = useRouter()
const { state, setRole, toggleRoleMenu, closePanels, showToast } = useDemoStore()

const roles: Array<{ id: Role; icon: string; label: string; detail: string }> = [
  { id: 'admin', icon: 'admin_panel_settings', label: 'Administrador', detail: 'Rectoría y gestión institucional' },
  { id: 'teacher', icon: 'co_present', label: 'Docente', detail: 'Cursos, asistencia y calificaciones' },
  { id: 'portal', icon: 'family_restroom', label: 'Acudiente', detail: 'Portal de la familia y del estudiante' },
]

function selectRole(role: Role) {
  if (role === state.role) {
    closePanels()
    return
  }
  setRole(role)
  router.push(roleHome(role))
  showToast(`Vista de ${roleLabel(role).toLowerCase()}`, 'Estás explorando la maqueta con este perfil.', 'info')
}
</script>

<template>
  <div class="relative">
    <button
      type="button"
      class="flex h-9 items-center gap-1.5 rounded-full border border-outline-variant/70 bg-white px-2.5 text-[11px] font-semibold text-on-surface transition hover:border-primary/30 hover:bg-surface-low focus-ring sm:gap-2 sm:px-3"
      :aria-expanded="state.roleMenuOpen"
      aria-haspopup="menu"
      @click.stop="toggleRoleMenu"
    >
      <AppIcon name="swap_horiz" :size="16" class="text-primary" />
      <span class="hidden sm:inline">{{ roleLabel(state.role) }}</span>
      <span class="rounded bg-primary-soft px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-primary">Demo</span>
      <AppIcon name="keyboard_arrow_down" :size="15" class="text-outline" />
    </button>

    <Transition name="page">
      <div
        v-if="state.roleMenuOpen"
        class="absolute right-0 top-11 z-50 w-[276px] rounded-2xl border border-outline-variant/60 bg-white p-2 shadow-float"
        role="menu"
      >
        <p class="px-3 pb-1.5 pt-2 text-[9.5px] font-bold uppercase tracking-[0.12em] text-outline">Ver la maqueta como</p>
        <button
          v-for="role in roles"
          :key="role.id"
          type="button"
          class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-surface-low"
          :class="state.role === role.id ? 'bg-primary-soft/60' : ''"
          role="menuitem"
          @click="selectRole(role.id)"
        >
          <span
            class="flex h-9 w-9 items-center justify-center rounded-lg"
            :class="state.role === role.id ? 'bg-white text-primary' : 'bg-surface-low text-on-surface-variant'"
          >
            <AppIcon :name="role.icon" :size="19" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-[12.5px] font-semibold text-on-surface">{{ role.label }}</span>
            <span class="block truncate text-[10.5px] text-on-surface-variant">{{ role.detail }}</span>
          </span>
          <AppIcon v-if="state.role === role.id" name="check" :size="17" class="text-primary" />
        </button>
      </div>
    </Transition>
  </div>
</template>
