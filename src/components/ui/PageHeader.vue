<script setup lang="ts">
import BaseButton from './BaseButton.vue'

withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    eyebrow?: string
    backTo?: string
    backLabel?: string
  }>(),
  {
    backLabel: 'Volver',
  },
)
</script>

<template>
  <div class="mb-5 flex flex-col gap-4 sm:mb-6 lg:flex-row lg:items-end lg:justify-between">
    <div class="min-w-0">
      <BaseButton v-if="backTo" :to="backTo" variant="ghost" size="sm" icon="arrow_back" class="-ml-2 mb-2">
        {{ backLabel }}
      </BaseButton>
      <p v-if="eyebrow" class="mb-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-primary">{{ eyebrow }}</p>
      <h1 class="text-[25px] font-semibold leading-tight tracking-[-0.03em] text-on-surface sm:text-[29px]">
        {{ title }}
      </h1>
      <p v-if="subtitle" class="mt-1.5 max-w-2xl text-sm leading-6 text-on-surface-variant">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
