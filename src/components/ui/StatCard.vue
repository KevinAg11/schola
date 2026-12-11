<script setup lang="ts">
import { computed } from 'vue'
import BaseCard from './BaseCard.vue'
import AppIcon from './AppIcon.vue'

const props = withDefaults(
  defineProps<{
    label: string
    value: string
    icon: string
    tone?: 'primary' | 'success' | 'warning' | 'error' | 'secondary'
    trend?: string
    trendLabel?: string
    trendDirection?: 'up' | 'down' | 'neutral'
    hint?: string
  }>(),
  {
    tone: 'primary',
    trendDirection: 'up',
  },
)

const tones = {
  primary: { tile: 'bg-primary-soft text-primary', spark: 'bg-primary' },
  success: { tile: 'bg-success-soft text-success', spark: 'bg-success' },
  warning: { tile: 'bg-warning-soft text-warning', spark: 'bg-warning' },
  error: { tile: 'bg-error-soft text-error', spark: 'bg-error' },
  secondary: { tile: 'bg-secondary-soft text-secondary', spark: 'bg-secondary' },
}

const trendTone = computed(() => {
  if (props.trendDirection === 'neutral') return 'text-on-surface-variant'
  return props.trendDirection === 'up' ? 'text-success' : 'text-error'
})
</script>

<template>
  <BaseCard class="relative overflow-hidden">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-[12px] font-medium text-on-surface-variant">{{ label }}</p>
        <p class="mt-2 text-[28px] font-bold leading-none tracking-[-0.03em] text-on-surface">{{ value }}</p>
        <div v-if="trend || hint" class="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span v-if="trend" class="inline-flex items-center gap-0.5 font-semibold" :class="trendTone">
            <AppIcon
              v-if="trendDirection !== 'neutral'"
              :name="trendDirection === 'up' ? 'trending_up' : 'trending_down'"
              :size="14"
            />
            {{ trend }}
          </span>
          <span v-if="trendLabel" class="text-on-surface-variant">{{ trendLabel }}</span>
          <span v-if="hint" class="text-on-surface-variant">{{ hint }}</span>
        </div>
      </div>
      <div class="icon-tile" :class="tones[tone].tile">
        <AppIcon :name="icon" :size="22" />
      </div>
    </div>
    <div class="pointer-events-none absolute -bottom-8 -right-6 h-24 w-24 rounded-full opacity-[0.05]" :class="tones[tone].spark" />
  </BaseCard>
</template>
