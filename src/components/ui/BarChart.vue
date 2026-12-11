<script setup lang="ts">
import { computed } from 'vue'
import VueApexCharts from 'vue3-apexcharts'
import type { ApexOptions } from 'apexcharts'

interface Series {
  name: string
  data: number[]
}

const props = withDefaults(
  defineProps<{
    categories: string[]
    series: Series[]
    colors?: string[]
    height?: number
    horizontal?: boolean
    distributed?: boolean
    stacked?: boolean
    showLegend?: boolean
    formatter?: (value: number) => string
  }>(),
  {
    colors: () => ['#3755c3'],
    height: 260,
    horizontal: false,
    distributed: false,
    stacked: false,
    showLegend: false,
  },
)

const formatValue = (value: number) => (props.formatter ? props.formatter(value) : value.toString())

const options = computed<ApexOptions>(() => ({
  chart: {
    type: 'bar',
    height: props.height,
    fontFamily: 'Inter Variable, Inter, sans-serif',
    toolbar: { show: false },
    stacked: props.stacked,
    parentHeightOffset: 0,
    animations: { enabled: true, speed: 500 },
  },
  colors: props.colors,
  plotOptions: {
    bar: {
      horizontal: props.horizontal,
      borderRadius: 6,
      borderRadiusApplication: 'end',
      columnWidth: props.horizontal ? '48%' : '46%',
      distributed: props.distributed,
    },
  },
  dataLabels: { enabled: false },
  stroke: { width: 0 },
  fill: { opacity: 1 },
  grid: {
    borderColor: '#e9edff',
    strokeDashArray: 4,
    padding: { left: 4, right: 4, top: 0, bottom: 0 },
  },
  xaxis: {
    categories: props.categories,
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: {
      style: { colors: '#757684', fontSize: '11px', fontFamily: 'Inter Variable, Inter, sans-serif' },
    },
  },
  yaxis: {
    labels: {
      style: { colors: '#757684', fontSize: '11px', fontFamily: 'Inter Variable, Inter, sans-serif' },
      formatter: formatValue,
    },
  },
  legend: {
    show: props.showLegend,
    position: 'top',
    horizontalAlign: 'right',
    fontFamily: 'Inter Variable, Inter, sans-serif',
    fontSize: '12px',
    markers: { size: 6, shape: 'circle' },
    itemMargin: { horizontal: 10, vertical: 0 },
  },
  tooltip: {
    theme: 'light',
    y: { formatter: formatValue },
  },
}))
</script>

<template>
  <div class="w-full">
    <VueApexCharts type="bar" :height="height" :options="options" :series="series" />
  </div>
</template>
