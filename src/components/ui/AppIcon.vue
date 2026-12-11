<script setup lang="ts">
withDefaults(
  defineProps<{
    name: string
    size?: number
    filled?: boolean
  }>(),
  {
    size: 20,
    filled: false,
  },
)
</script>

<template>
  <span
    class="material-symbols-outlined"
    :class="{ filled }"
    :style="{ fontSize: `${size}px` }"
    aria-hidden="true"
  >
    {{ name }}
  </span>
</template>
