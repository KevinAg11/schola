<script setup lang="ts">
withDefaults(
  defineProps<{
    padding?: 'none' | 'sm' | 'md' | 'lg'
    hover?: boolean
    flat?: boolean
  }>(),
  {
    padding: 'md',
    hover: false,
    flat: false,
  },
)

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
}
</script>

<template>
  <div
    :class="[
      flat ? 'card-flat' : 'card',
      paddings[padding],
      hover ? 'transition duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-float' : '',
    ]"
  >
    <slot />
  </div>
</template>
