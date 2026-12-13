<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useDemoStore } from '@/stores/demo'
import { session } from '@/stores/session'
import { role as accountRole } from '@/stores/account'
import { mobileNavByRole, portalMobileNavByAccountRole } from '@/lib/navigation'
import AppIcon from '@/components/ui/AppIcon.vue'

const route = useRoute()
const { state, openSidebar } = useDemoStore()
const items = computed(() => {
  if (session.identity && (accountRole.value === 'student' || accountRole.value === 'guardian')) {
    return portalMobileNavByAccountRole[accountRole.value]
  }
  return mobileNavByRole[state.role]
})

function isActive(to: string) {
  if (to === '/admin' || to === '/docente' || to === '/portal') return route.path === to
  return route.path === to || route.path.startsWith(`${to}/`)
}
</script>

<template>
  <nav class="app-bottom-nav fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant/60 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
    <div class="mx-auto grid max-w-lg grid-cols-5">
      <RouterLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="relative flex flex-col items-center justify-center gap-0.5 py-2 text-[9.5px] font-medium transition"
        :class="isActive(item.to) ? 'text-primary' : 'text-on-surface-variant'"
      >
        <span
          class="flex h-8 w-12 items-center justify-center rounded-full transition"
          :class="isActive(item.to) ? 'bg-primary-soft' : ''"
        >
          <AppIcon :name="item.icon" :size="20" :filled="isActive(item.to)" />
        </span>
        <span class="max-w-full truncate">{{ item.label }}</span>
        <span
          v-if="item.badge && item.badge !== '0'"
          class="absolute right-[calc(50%-22px)] top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[8px] font-bold text-white"
        >
          {{ item.badge }}
        </span>
      </RouterLink>
      <button
        type="button"
        class="flex flex-col items-center justify-center gap-0.5 py-2 text-[9.5px] font-medium text-on-surface-variant"
        @click="openSidebar"
      >
        <span class="flex h-8 w-12 items-center justify-center rounded-full">
          <AppIcon name="menu" :size="20" />
        </span>
        <span>Menú</span>
      </button>
    </div>
  </nav>
</template>
