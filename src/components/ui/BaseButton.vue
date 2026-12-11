<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import AppIcon from './AppIcon.vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'soft'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit' | 'reset'
    icon?: string
    trailingIcon?: string
    loading?: boolean
    block?: boolean
    square?: boolean
    disabled?: boolean
    to?: string
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    loading: false,
    block: false,
    square: false,
    disabled: false,
  },
)

const variants = {
  primary: 'bg-primary text-white shadow-sm hover:bg-primary-container focus-visible:ring-primary/20',
  secondary: 'bg-secondary-container text-on-primary-soft hover:bg-secondary-container/80 focus-visible:ring-secondary/20',
  outline: 'border border-outline-variant bg-white text-on-surface hover:border-outline hover:bg-surface-low focus-visible:ring-primary/20',
  ghost: 'text-on-surface-variant hover:bg-surface-low hover:text-on-surface focus-visible:ring-primary/20',
  danger: 'bg-error text-white hover:bg-error/90 focus-visible:ring-error/20',
  soft: 'bg-primary-soft text-primary hover:bg-primary-soft/75 focus-visible:ring-primary/20',
}

const sizes = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-sm gap-2',
}

const squareSizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-sm',
}

const iconSizes = { sm: 16, md: 18, lg: 20 }

const classes = computed(() => [
  'inline-flex items-center justify-center rounded-full font-semibold outline-none transition duration-150 focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-50',
  variants[props.variant],
  props.square ? squareSizes[props.size] : sizes[props.size],
  props.block ? 'w-full' : '',
])
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    :to="to"
    :type="to ? undefined : type"
    :disabled="!to && (disabled || loading)"
    :class="[classes, square ? '!px-0' : '']"
  >
    <AppIcon v-if="loading" name="progress_activity" :size="iconSizes[size]" class="animate-spin" />
    <AppIcon v-else-if="icon" :name="icon" :size="iconSizes[size]" />
    <span v-if="$slots.default"><slot /></span>
    <AppIcon v-if="trailingIcon" :name="trailingIcon" :size="iconSizes[size]" />
  </component>
</template>
