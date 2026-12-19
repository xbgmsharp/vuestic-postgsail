<script setup>
  import { computed } from 'vue'
  import VChart, { THEME_KEY } from 'vue-echarts'
  import * as echarts from 'echarts/core'
  import { LineChart } from 'echarts/charts'
  import { GridComponent, LegendComponent, TooltipComponent, TitleComponent } from 'echarts/components'
  import { CanvasRenderer } from 'echarts/renderers'

  echarts.use([GridComponent, LineChart, LegendComponent, TooltipComponent, TitleComponent, CanvasRenderer])

  const props = defineProps({
    polarcsv: {
      type: String,
      required: true,
    },
    theme: {
      type: String,
      default: THEME_KEY.LIGHT,
    },
  })

  const CSV_PREAMBLE = 'twa/tws'
  const parseCSV = (csv) => {
    csv = String(csv || '')
      .replace(/^\uFEFF/, '')
      .trim()
    if (!csv || csv.indexOf(CSV_PREAMBLE) !== 0) {
      console.error('CSV should start with ' + CSV_PREAMBLE)
      throw new Error('Invalid CSV')
    }
    const rows = csv
      .split(/\r?\n/)
      .filter((row) => row.trim())
      .map((row) => row.split(';').map((value) => value.trim()))
    const headers = rows[0].slice(1).map(Number)
    const rawData = rows.slice(1).map((row) => row.map((value) => Number(value)))
    if (!headers.length || !rawData.length || headers.some((value) => !Number.isFinite(value))) {
      throw new Error('Invalid polar CSV values')
    }
    const twsLabels = headers
    if (rawData.some((row) => !Number.isFinite(row[0]))) {
      throw new Error('Invalid polar CSV angles')
    }
    return { twsLabels, rawData }
  }

  const buildSeries = (twsLabels, rawData) => {
    return twsLabels
      .map((tws, i) => {
        const data = rawData
          .map((row) => [row[0], row[i + 1]])
          .filter((point) => Number.isFinite(point[0]) && Number.isFinite(point[1]) && point[1] > 0)
          .sort((a, b) => a[0] - b[0])
        return {
          name: `${tws} kn`,
          type: 'line',
          smooth: 0.2,
          symbol: 'circle',
          symbolSize: 5,
          connectNulls: false,
          data,
          emphasis: { focus: 'series' },
        }
      })
      .filter((series) => series.data.length > 0)
  }

  const chartOptions = computed(() => {
    try {
      const { twsLabels, rawData } = parseCSV(props.polarcsv)
      return {
        tooltip: {
          trigger: 'item',
          formatter: (params) =>
            `<strong>TWA ${Number(params.value[0]).toFixed(0)}°</strong><br/>Boat speed: ${Number(
              params.value[1],
            ).toFixed(1)} kn<br/>TWS: ${params.seriesName}`,
        },
        legend: {
          type: 'scroll',
          top: 8,
        },
        grid: { left: 36, right: 18, top: 48, bottom: 32 },
        xAxis: {
          type: 'value',
          name: 'TWA',
          nameLocation: 'middle',
          nameGap: 28,
          min: 0,
          max: 180,
          interval: 30,
          axisLabel: { formatter: '{value}°' },
          splitLine: { lineStyle: { opacity: 0.18 } },
        },
        yAxis: {
          type: 'value',
          min: 0,
          splitLine: { lineStyle: { opacity: 0.18 } },
        },
        series: buildSeries(twsLabels, rawData),
      }
    } catch (error) {
      console.error(error)
      return { series: [] }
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
