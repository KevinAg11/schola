<script setup lang="ts">
import { computed } from 'vue'
import { getInitials } from '@/lib/format'

const props = withDefaults(
  defineProps<{
    name: string
    size?: number
    ring?: boolean
    status?: 'online' | 'offline' | 'warning'
  }>(),
  {
    size: 40,
    ring: false,
  },
)

const palettes = [
  { bg: '#dbe4ff', fg: '#173bab' },
  { bg: '#efedff', fg: '#444173' },
  { bg: '#e6f7ef', fg: '#005236' },
  { bg: '#fff1dc', fg: '#6b3f00' },
  { bg: '#fbeaff', fg: '#86198f' },
  { bg: '#ffdad6', fg: '#93000a' },
  { bg: '#e0f2fe', fg: '#075985' },
  { bg: '#f3e8ff', fg: '#6b21a8' },
]

const initials = computed(() => getInitials(props.name))
const palette = computed(() => {
  const hash = props.name.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return palettes[hash % palettes.length]
})
const statusClass = computed(() => {
  if (props.status === 'online') return 'bg-emerald-500'
  if (props.status === 'warning') return 'bg-amber-500'
  if (props.status === 'offline') return 'bg-outline'
  return ''
})
</script>

<template>
  <span
    class="relative inline-flex shrink-0 items-center justify-center rounded-full font-semibold"
    :class="ring ? 'ring-2 ring-white' : ''"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      backgroundColor: palette.bg,
      color: palette.fg,
      fontSize: `${Math.max(10, Math.round(size * 0.34))}px`,
    }"
  >
    {{ initials }}
    <span
      v-if="status"
      class="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white"
      :class="statusClass"
    />
  </span>
</template>
