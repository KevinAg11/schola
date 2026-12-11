<script setup lang="ts">
import { computed } from 'vue'
import VueApexCharts from 'vue3-apexcharts'
import type { ApexOptions } from 'apexcharts'

const props = withDefaults(
  defineProps<{
    series: number[]
    labels: string[]
    colors?: string[]
    height?: number
    total?: string
    totalLabel?: string
  }>(),
  {
    colors: () => ['#3755c3', '#c7c3fe', '#4edea3', '#ffddb3', '#ffdad6'],
    height: 210,
    total: '',
    totalLabel: '',
  },
)

const options = computed<ApexOptions>(() => ({
  chart: {
    type: 'donut',
    height: props.height,
    fontFamily: 'Inter Variable, Inter, sans-serif',
    parentHeightOffset: 0,
    animations: { enabled: true, speed: 500 },
  },
  labels: props.labels,
  colors: props.colors,
  stroke: { width: 0 },
  dataLabels: { enabled: false },
  plotOptions: {
    pie: {
      donut: {
        size: '74%',
        labels: { show: false },
      },
    },
  },
  legend: { show: false },
  tooltip: { theme: 'light' },
}))
</script>

<template>
  <div class="relative w-full">
    <VueApexCharts type="donut" :height="height" :options="options" :series="series" />
    <div v-if="total" class="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div class="text-center">
        <p class="text-[25px] font-bold leading-none tracking-[-0.03em] text-on-surface">{{ total }}</p>
        <p v-if="totalLabel" class="mt-1 text-[10px] font-medium uppercase tracking-[0.08em] text-on-surface-variant">{{ totalLabel }}</p>
      </div>
    </div>
  </div>
</template>
