<script setup>
  import { computed } from 'vue'
  import { dateFormatUTC } from '../../utils/dateFormatter.js'

  import VChart, { THEME_KEY } from 'vue-echarts'
  import { use } from 'echarts/core'
  import { LineChart } from 'echarts/charts'
  import {
    GridComponent,
    LegendComponent,
    TooltipComponent,
    TitleComponent,
    DataZoomComponent,
  } from 'echarts/components'
  import { CanvasRenderer } from 'echarts/renderers'

  use([GridComponent, LineChart, CanvasRenderer, LegendComponent, TooltipComponent, TitleComponent, DataZoomComponent])

  const props = defineProps({
    series: {
      type: Array,
      required: true,
    },
    theme: {
      type: String,
      default: THEME_KEY.LIGHT,
    },
  })

  const chartOptions = computed(() => {
    const points = props.series
      .map((item) => ({
        time: new Date(item[0]).getTime(),
        boat: Number(item[1]),
        wind: Number(item[2]),
      }))
      .filter((item) => Number.isFinite(item.time) && Number.isFinite(item.boat) && Number.isFinite(item.wind))
      .sort((a, b) => a.time - b.time)

    return {
      animationDuration: 300,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'line' },
        formatter: (params) => {
          const time = params?.[0]?.value?.[0]
          let html = `<strong>${dateFormatUTC(time)}</strong><br/>`
          params.forEach((item) => {
            const value = Number(item.value?.[1])
            if (!Number.isFinite(value)) return
            html += `<span style="display:inline-block;margin-right:6px;border-radius:50%;width:8px;height:8px;background:${
              item.color
            };"></span>${item.seriesName}: ${value.toFixed(1)} kn<br/>`
          })
          return html
        },
      },
      legend: {
        data: ['Boat Speed', 'Wind Speed'],
        top: 8,
      },
      grid: { left: 36, right: 18, top: 48, bottom: 32 },
      xAxis: {
        type: 'time',
        axisLabel: { hideOverlap: true },
        axisLine: { lineStyle: { opacity: 0.35 } },
      },
      yAxis: {
        type: 'value',
        min: 0,
        splitLine: { lineStyle: { opacity: 0.18 } },
      },
      dataZoom: [{ type: 'inside', filterMode: 'none' }],
      series: [
        {
          name: 'Boat Speed',
          type: 'line',
          data: points.map((item) => [item.time, item.boat]),
          smooth: 0.25,
          symbol: 'none',
          sampling: 'lttb',
          lineStyle: { width: 2, color: '#3478f6' },
          areaStyle: { color: '#3478f6', opacity: 0.08 },
        },
        {
          name: 'Wind Speed',
          type: 'line',
          data: points.map((item) => [item.time, item.wind]),
          smooth: 0.25,
          symbol: 'none',
          sampling: 'lttb',
          lineStyle: { width: 2, color: '#e67e22' },
        },
      ],
    }
  })
  const themeOption = computed(() => {
    return props.theme || THEME_KEY.LIGHT
  })
</script>

<template>
  <div class="performance-chart">
    <v-chart :option="chartOptions" :theme="themeOption" autoresize />
  </div>
</template>

<style lang="scss">
  .performance-chart {
    width: 100%;
    min-width: 0;
    height: 320px;
  }
</style>
