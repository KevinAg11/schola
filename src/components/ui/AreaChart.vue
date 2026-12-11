<script setup lang="ts">
import { computed } from 'vue'
import VueApexCharts from 'vue3-apexcharts'
import type { ApexOptions } from 'apexcharts'

const props = withDefaults(
  defineProps<{
    data: number[]
    categories?: string[]
    height?: number
    color?: string
    name?: string
    sparkline?: boolean
    showGrid?: boolean
    showXAxis?: boolean
    showYAxis?: boolean
    formatter?: (value: number) => string
  }>(),
  {
    categories: () => [],
    height: 240,
    color: '#3755c3',
    name: 'Serie',
    sparkline: false,
    showGrid: true,
    showXAxis: true,
    showYAxis: true,
  },
)

const formatValue = (value: number) => (props.formatter ? props.formatter(value) : value.toString())

const series = computed(() => [{ name: props.name, data: props.data }])

const options = computed<ApexOptions>(() => ({
  chart: {
    type: 'area',
    height: props.height,
    fontFamily: 'Inter Variable, Inter, sans-serif',
    toolbar: { show: false },
    zoom: { enabled: false },
    sparkline: { enabled: props.sparkline },
    parentHeightOffset: 0,
    animations: { enabled: true, speed: 500 },
  },
  colors: [props.color],
  stroke: { curve: 'smooth', width: props.sparkline ? 2.4 : 3 },
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: props.sparkline ? 0.25 : 0.26,
      opacityTo: 0.01,
      stops: [0, 92, 100],
    },
  },
  dataLabels: { enabled: false },
  markers: {
    size: 0,
    strokeWidth: 2,
    hover: { size: 5 },
  },
  grid: {
    show: props.showGrid && !props.sparkline,
    borderColor: '#e9edff',
    strokeDashArray: 4,
    padding: { left: 4, right: 6, top: 0, bottom: 0 },
  },
  xaxis: {
    categories: props.categories,
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: {
      show: props.showXAxis && !props.sparkline,
      style: { colors: '#757684', fontSize: '11px', fontFamily: 'Inter Variable, Inter, sans-serif' },
    },
    tooltip: { enabled: false },
  },
  yaxis: {
    show: props.showYAxis && !props.sparkline,
    labels: {
      style: { colors: '#757684', fontSize: '11px', fontFamily: 'Inter Variable, Inter, sans-serif' },
      formatter: formatValue,
    },
  },
  tooltip: {
    enabled: !props.sparkline,
    theme: 'light',
    y: { formatter: formatValue },
  },
  legend: { show: false },
}))
</script>

<template>
  <div class="w-full">
    <VueApexCharts type="area" :height="height" :options="options" :series="series" />
  </div>
</template>
