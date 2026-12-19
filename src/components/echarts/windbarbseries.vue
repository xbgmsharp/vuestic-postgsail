<script setup>
  import { computed } from 'vue'
  import VChart, { THEME_KEY } from 'vue-echarts'
  import * as echarts from 'echarts/core'
  import { LineChart, CustomChart } from 'echarts/charts'
  import { GridComponent, LegendComponent, TooltipComponent, TitleComponent } from 'echarts/components'
  import { CanvasRenderer } from 'echarts/renderers'
  import { dateFormatUTC } from '../../utils/dateFormatter.js'
  import { default as utils } from '../../utils/utils.js'

  echarts.use([
    GridComponent,
    LineChart,
    CustomChart,
    CanvasRenderer,
    LegendComponent,
    TooltipComponent,
    TitleComponent,
  ])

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

  function buildWindBarb(speed, direction, x, y, api) {
    let remaining = Math.round(speed)

    const rad = ((direction - 90) * Math.PI) / 180
    const cos = Math.cos(rad)
    const sin = Math.sin(rad)

    const shaftLength = 20
    const shaftX = x + cos * shaftLength
    const shaftY = y + sin * shaftLength

    let shapes = [
      {
        type: 'line',
        shape: { x1: x, y1: y, x2: shaftX, y2: shaftY },
        style: { stroke: '#334155', lineWidth: 2 },
      },
    ]

    let pos = 0
    const spacing = 4
    const barbLen = 10

    // place from tip backwards
    while (remaining >= 50) {
      const px = shaftX - cos * pos
      const py = shaftY - sin * pos
      const tx = px - cos * barbLen + sin * barbLen
      const ty = py - sin * barbLen - cos * barbLen
      shapes.push({
        type: 'polygon',
        shape: {
          points: [
            [px, py],
            [tx, ty],
            [px, py - 0.1],
          ],
        },
        style: { fill: '#334155' },
      })
      remaining -= 50
      pos += spacing * 2
    }

    while (remaining >= 10) {
      const px = shaftX - cos * pos
      const py = shaftY - sin * pos
      const tx = px + sin * barbLen
      const ty = py - cos * barbLen
      shapes.push({
        type: 'line',
        shape: { x1: px, y1: py, x2: tx, y2: ty },
        style: { stroke: '#334155', lineWidth: 2 },
      })
      remaining -= 10
      pos += spacing
    }

    if (remaining >= 5) {
      const px = shaftX - cos * pos
      const py = shaftY - sin * pos
      const tx = px + sin * (barbLen * 0.5)
      const ty = py - cos * (barbLen * 0.5)
      shapes.push({
        type: 'line',
        shape: { x1: px, y1: py, x2: tx, y2: ty },
        style: { stroke: '#334155', lineWidth: 2 },
      })
    }

    return { type: 'group', children: shapes }
  }

  const chartOptions = computed(() => {
    const points = props.series
      .map((item) => ({
        time: new Date(item[0]).getTime(),
        direction: Number(item[1]),
        speed: Number(item[2]),
      }))
      .filter((item) => Number.isFinite(item.time) && Number.isFinite(item.direction) && Number.isFinite(item.speed))
      .sort((a, b) => a.time - b.time)

    const step = Math.max(1, Math.ceil(points.length / 40))
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'line' },
        formatter: (params) => {
          const time = params?.[0]?.value?.[0]
          let html = `<strong>${dateFormatUTC(time)}</strong><br/>`
          params.forEach((item) => {
            if (item.seriesType === 'line') {
              html += `<span style="display:inline-block;margin-right:6px;border-radius:50%;width:8px;height:8px;background:${
                item.color
              };"></span>Wind Speed: ${Number(item.value[1]).toFixed(1)} kn<br/>`
            }
            if (item.seriesType === 'custom') {
              const direction = Number(item.value[1])
              html += `Wind Direction: ${Math.round(direction)}° ${utils.deriveWindDir(direction)}<br/>`
            }
          })
          return html
        },
      },
      legend: {
        data: ['Wind Speed', 'Wind Direction'],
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
      series: [
        {
          type: 'line',
          name: 'Wind Speed',
          smooth: 0.25,
          symbol: 'none',
          sampling: 'lttb',
          lineStyle: { width: 2, color: '#e67e22' },
          areaStyle: { color: '#e67e22', opacity: 0.12 },
          data: points.map((item) => [item.time, item.speed]),
        },
        {
          type: 'custom',
          name: 'Wind Direction',
          renderItem: (_params, api) => {
            const xValue = api.value(0)
            const dir = api.value(1)
            const speed = api.value(2)
            const coord = api.coord([xValue, speed])
            return buildWindBarb(speed, dir, coord[0], coord[1], api)
          },
          encode: { x: 0, y: 2, tooltip: [1, 2] },
          data: points
            .map((item, index) => (index % step === 0 ? [item.time, item.direction, item.speed] : null))
            .filter(Boolean),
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
