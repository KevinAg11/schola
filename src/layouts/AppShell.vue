<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import type { Role } from '@/types'
import { useDemoStore } from '@/stores/demo'
import { session } from '@/stores/session'
import { loadAccount } from '@/stores/account'
import Sidebar from '@/components/layout/Sidebar.vue'
import Topbar from '@/components/layout/Topbar.vue'
import MobileBottomNav from '@/components/layout/MobileBottomNav.vue'

const route = useRoute()
const { state, setRole, closeSidebar } = useDemoStore()

watch(
  () => route.meta.role,
  (role) => {
    if (role) setRole(role as Role)
    closeSidebar()
  },
  { immediate: true },
)

watch(
  () => session.identity?.persona_id,
  (id) => {
    if (id) void loadAccount()
  },
  { immediate: true },
)

</script>

<template>
  <div class="min-h-screen bg-background">
    <Sidebar />
    <div class="app-main flex min-h-screen flex-col lg:pl-[272px]">
      <Topbar />
      <main class="flex-1 pb-24 lg:pb-0">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </main>
    </div>
    <MobileBottomNav />
  </div>
</template>
