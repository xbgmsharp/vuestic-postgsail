<script setup>
  import { computed } from 'vue'
  import speedChart from '../../../components/echarts/linetimeseries.vue'
  import windChart from '../../../components/echarts/windbarbseries.vue'
  import polarChart from '../../../components/echarts/polarline.vue'

  const props = defineProps({
    speeddata: {
      type: Array,
      required: true,
    },
    winddata: {
      type: Array,
      required: true,
    },
    twddata: {
      type: Array,
      required: true,
    },
    polardata: {
      type: String,
      defaut: null,
      required: false,
    },
    labels: {
      type: Array,
      required: true,
    },
    loading: {
      type: Boolean,
      required: true,
    },
  })

  const speedComputed = computed(() => {
    let speed_arr = []
    if (Array.isArray(props.speeddata) && props.speeddata.length > 0) {
      props.speeddata.forEach((currentElement, index, array) => {
        if (props.speeddata[index] != null && props.winddata[index] != null) {
          //console.log(props.labels[index], props.twddata[index], props.winddata[index])
          speed_arr.push([props.labels[index], props.speeddata[index], props.winddata[index]])
        }
      })
    }
    //console.log(speed_arr)
    return speed_arr
  })
  const twdComputed = computed(() => {
    let wind_arr = []
    if (Array.isArray(props.twddata) && props.twddata.length > 0) {
      props.twddata.forEach((currentElement, index, array) => {
        if (props.twddata[index] != null && props.winddata[index] != null) {
          //console.log(props.labels[index], props.twddata[index], props.winddata[index])
          wind_arr.push([props.labels[index], props.twddata[index], props.winddata[index]])
        }
      })
    }
    //console.log(wind_arr)
    return wind_arr
  })

  const polarComputed = computed(() => {
    //console.log('polarComputed', props.polardata)
    return props.polardata || null
  })
  const hasSpeedData = computed(() => speedComputed.value.length > 0)
  const hasWindData = computed(() => twdComputed.value.length > 0)
  const hasPolarData = computed(() => typeof polarComputed.value === 'string' && polarComputed.value.trim().length > 0)
</script>

<template>
  <div class="performance-sidebar">
    <va-card v-if="hasSpeedData" class="performance-card">
      <va-card-title>Boat and wind speed</va-card-title>
      <va-card-content class="!p-2">
        <speedChart :series="speedComputed" />
      </va-card-content>
    </va-card>
    <div v-else class="p-4 text-center text-gray-500">No boat and wind speed data available.</div>
    <va-card v-if="hasWindData" class="performance-card">
      <va-card-title>Wind speed and direction</va-card-title>
      <va-card-content class="!p-2">
        <windChart :series="twdComputed" />
      </va-card-content>
    </va-card>
    <div v-else class="p-4 text-center text-gray-500">No wind speed and direction data available.</div>
    <va-card v-if="hasPolarData" class="performance-card">
      <va-card-title>Sailing polar</va-card-title>
      <va-card-content class="!p-2">
        <polarChart :polarcsv="polarComputed" />
      </va-card-content>
    </va-card>
    <div v-else class="p-4 text-center text-gray-500">No polar data available.</div>
  </div>
</template>

<style scoped>
  .performance-sidebar {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    width: calc(100% + 2rem);
    margin-inline: -1rem;
    min-width: 0;
  }

  .performance-card {
    width: 100%;
    min-width: 0;
  }
</style>
