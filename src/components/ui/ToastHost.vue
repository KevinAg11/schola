<script setup lang="ts">
import { useDemoStore } from '@/stores/demo'
import AppIcon from './AppIcon.vue'

const { state, dismissToast } = useDemoStore()

const icons = {
  success: 'check_circle',
  info: 'info',
  warning: 'warning',
  error: 'error',
}

const tones = {
  success: 'bg-success-soft text-success',
  info: 'bg-info-soft text-info',
  warning: 'bg-warning-soft text-warning',
  error: 'bg-error-soft text-error',
}
</script>

<template>
  <div class="pointer-events-none fixed bottom-24 right-4 z-[120] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2 lg:bottom-6 lg:right-6">
    <TransitionGroup name="toast">
      <div
        v-for="toast in state.toasts"
        :key="toast.id"
        class="pointer-events-auto flex items-start gap-3 rounded-2xl border border-outline-variant/60 bg-white p-3.5 shadow-float"
      >
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :class="tones[toast.type]">
          <AppIcon :name="icons[toast.type]" :size="19" />
        </div>
        <div class="min-w-0 flex-1 pt-0.5">
          <p class="text-sm font-semibold text-on-surface">{{ toast.title }}</p>
          <p v-if="toast.message" class="mt-0.5 text-xs leading-5 text-on-surface-variant">{{ toast.message }}</p>
        </div>
        <button class="rounded-full p-1 text-outline transition hover:bg-surface-low" aria-label="Cerrar notificación" @click="dismissToast(toast.id)">
          <AppIcon name="close" :size="16" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
