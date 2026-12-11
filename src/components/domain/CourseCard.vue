<script setup lang="ts">
import type { Course } from '@/types'
import BaseCard from '@/components/ui/BaseCard.vue'
import Avatar from '@/components/ui/Avatar.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import BaseBadge from '@/components/ui/BaseBadge.vue'

defineProps<{
  course: Course
}>()
</script>

<template>
  <BaseCard padding="none" hover class="overflow-hidden">
    <div class="h-1.5" :style="{ background: course.accent }" />
    <div class="p-5">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          <div
            class="flex h-11 w-11 items-center justify-center rounded-xl"
            :style="{ background: `${course.accent}14`, color: course.accent }"
          >
            <AppIcon name="school" :size="22" />
          </div>
          <div>
            <p class="text-[16px] font-semibold leading-none text-on-surface">{{ course.grade }}{{ course.section }}</p>
            <p class="mt-1 text-[10.5px] text-on-surface-variant">{{ course.schedule }}</p>
          </div>
        </div>
        <BaseBadge tone="success" dot>Activo</BaseBadge>
      </div>

      <div class="mt-4 flex items-center gap-2">
        <Avatar :name="course.director" :size="28" />
        <div class="min-w-0">
          <p class="text-[9px] uppercase tracking-[0.06em] text-outline">Director de grupo</p>
          <p class="truncate text-[11px] font-semibold text-on-surface">{{ course.director }}</p>
        </div>
      </div>

      <div class="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-surface-low/70 p-3">
        <div>
          <p class="text-[9px] text-on-surface-variant">Estudiantes</p>
          <p class="mt-1 text-[13px] font-bold text-on-surface">{{ course.students }}</p>
        </div>
        <div>
          <p class="text-[9px] text-on-surface-variant">Promedio</p>
          <p class="mt-1 text-[13px] font-bold text-success">{{ course.average.toFixed(1) }}</p>
        </div>
        <div>
          <p class="text-[9px] text-on-surface-variant">Asistencia</p>
          <p class="mt-1 text-[13px] font-bold text-on-surface">{{ course.attendance }}%</p>
        </div>
      </div>

      <div class="mt-4">
        <div class="mb-1.5 flex items-center justify-between text-[10px]">
          <span class="text-on-surface-variant">Avance del periodo</span>
          <span class="font-semibold text-on-surface">{{ course.progress }}%</span>
        </div>
        <ProgressBar :value="course.progress" :tone="course.progress >= 70 ? 'success' : 'primary'" height="h-1.5" />
      </div>

      <div class="mt-4 flex items-center gap-2 border-t border-outline-variant/40 pt-3">
        <slot name="actions">
          <div class="flex items-center gap-1.5 text-[10px] text-on-surface-variant">
            <AppIcon name="schedule" :size="14" class="text-outline" />
            <span class="truncate">{{ course.nextClass }}</span>
          </div>
        </slot>
      </div>
    </div>
  </BaseCard>
</template>
