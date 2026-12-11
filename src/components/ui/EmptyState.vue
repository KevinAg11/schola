<script setup lang="ts">
import AppIcon from './AppIcon.vue'

withDefaults(
  defineProps<{
    icon?: string
    title: string
    description?: string
  }>(),
  {
    icon: 'inbox',
  },
)
</script>

<template>
  <div class="flex flex-col items-center justify-center px-6 py-12 text-center">
    <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-low text-primary">
      <AppIcon :name="icon" :size="26" />
    </div>
    <h3 class="text-base font-semibold text-on-surface">{{ title }}</h3>
    <p v-if="description" class="mt-1 max-w-sm text-sm leading-6 text-on-surface-variant">{{ description }}</p>
    <div v-if="$slots.default" class="mt-5">
      <slot />
    </div>
  </div>
</template>
