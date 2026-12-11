<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number
    tone?: 'primary' | 'success' | 'warning' | 'error' | 'secondary'
    height?: string
  }>(),
  {
    tone: 'primary',
    height: 'h-1.5',
  },
)

const tones = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  secondary: 'bg-secondary',
}

const width = computed(() => `${Math.min(100, Math.max(0, props.value))}%`)
</script>

<template>
  <div class="w-full overflow-hidden rounded-full bg-surface-container" :class="height">
    <div class="h-full rounded-full transition-all duration-500" :class="tones[tone]" :style="{ width }" />
  </div>
</template>
