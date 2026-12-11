<script setup lang="ts">
import AppIcon from './AppIcon.vue'

withDefaults(
  defineProps<{
    label?: string
    tone?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'secondary'
    dot?: boolean
    icon?: string
  }>(),
  {
    tone: 'neutral',
    dot: false,
  },
)

const tones = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  error: 'bg-error-soft text-error',
  info: 'bg-info-soft text-info',
  neutral: 'bg-surface-container text-on-surface-variant',
  secondary: 'bg-secondary-soft text-secondary',
}

const dots = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  info: 'bg-info',
  neutral: 'bg-outline',
  secondary: 'bg-secondary',
}
</script>

<template>
  <span class="chip" :class="tones[tone]">
    <span v-if="dot" class="h-1.5 w-1.5 rounded-full" :class="dots[tone]" />
    <AppIcon v-if="icon" :name="icon" :size="13" />
    <slot>{{ label }}</slot>
  </span>
</template>
