<template>
  <va-card class="leaflet-map__full monitoring-map-page">
    <template v-if="apiError">
      <va-alert color="danger" outline class="mb-4"> {{ $t('api.error') }}: {{ apiError }} </va-alert>
    </template>
    <template v-if="offline && apiSuccess && nodatayet">
      <noDataYet />
    </template>
    <template v-if="!offline && apiSuccess && !nodatayet">
      <template v-if="mapGeoJsonFeatures">
        <l-map
          id="monitoring-map3"
          :tabs="['panel']"
          :tabs-auto-open="true"
          :geo-json-feature="Array.isArray(mapGeoJsonFeatures) ? null : mapGeoJsonFeatures"
          :geo-json-features="Array.isArray(mapGeoJsonFeatures) ? mapGeoJsonFeatures : null"
          :map-zoom="13"
          map-type="Satellite"
        >
          <template #tab-panel>{{ items_modern.vessel_name }}</template>
          <template #content-panel>
            <div v-if="items_modern && items_modern.vessel_name" class="monitoring-panel">
              <!-- ── BOAT CARD ─────────────────────────────── -->
              <section class="boat-card" aria-label="Boat status">
                <!-- Status pill -->
                <div class="status-line">
                  <span class="status-pill" :class="statusPillClass">
                    <svg
                      v-if="items_modern.status === 'anchored'"
                      class="icon"
                      viewBox="0 0 576 512"
                      aria-hidden="true"
                      fill="currentColor"
                    >
                      <path
                        d="M192 56c0-13.3 10.7-24 24-24l144 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-40 0 0 56.5C369.4 148.1 416 208.8 416 280c0 2.3-.1 4.6-.2 6.9l56.9-56.9c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9l-96 96c-9.4 9.4-24.6 9.4-33.9 0l-96-96c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l41 41c-.5-3.9-.7-7.9-.7-11.9c0-57.4-46.6-104-104-104S147 201.6 147 259c0 4 .2 7.9 .7 11.9l41-41c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9l-96 96c-9.4 9.4-24.6 9.4-33.9 0l-96-96c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l56.9 56.9C87.1 284.6 87 282.3 87 280c0-71.2 46.6-131.9 111-152.5L198 80l-6 0c-13.3 0-24-10.7-24-24z"
                      />
                    </svg>
                    <svg
                      v-else-if="items_modern.status === 'moored'"
                      class="icon"
                      viewBox="0 0 576 512"
                      aria-hidden="true"
                      fill="currentColor"
                    >
                      <path
                        d="M192 32c0-17.7 14.3-32 32-32H352c17.7 0 32 14.3 32 32V64h48c26.5 0 48 21.5 48 48V240l44.4 14.8c23.1 7.7 29.5 37.5 11.5 53.9l-101 92.6c-16.2 9.4-34.7 15.1-50.9 15.1c-19.6 0-40.8-7.7-59.2-20.3c-22.1-15.5-51.6-15.5-73.7 0c-17.1 11.8-38 20.3-59.2 20.3c-16.2 0-34.7-5.7-50.9-15.1l-101-92.6c-18-16.5-11.6-46.2 11.5-53.9L96 240V112c0-26.5 21.5-48 48-48h48V32z"
                      />
                    </svg>
                    <svg v-else class="icon" viewBox="0 0 512 512" aria-hidden="true" fill="currentColor">
                      <path
                        d="M256 0c17.7 0 32 14.3 32 32l0 10.4C381.9 56.3 454.1 132.5 462.8 228l1.3 14.5c1.6 18-11.6 33.9-29.6 35.5s-33.9-11.6-35.5-29.6l-1.3-14.5C390.3 164.5 329.5 112 256 112c-73.5 0-134.3 52.5-141.1 121.4l-1.3 14.5c-1.6 18-17.5 31.2-35.5 29.6s-31.2-17.5-29.6-35.5l1.3-14.5C57.9 132.5 130.1 56.3 224 42.4L224 32c0-17.7 14.3-32 32-32z"
                      />
                    </svg>
                    <span class="status-pill-label">{{ statusLabel }}</span>
                  </span>
                </div>

                <p v-if="vesselModel" class="boat-sub">{{ vesselModel }}</p>

                <!-- Action chips -->
                <div class="panel-chips">
                  <router-link class="panel-chip" :to="{ name: 'history' }">
                    <svg class="icon" viewBox="0 0 448 512" aria-hidden="true" fill="currentColor">
                      <path
                        d="M96 0C43 0 0 43 0 96V416c0 53 43 96 96 96H384h32c17.7 0 32-14.3 32-32s-14.3-32-32-32V384c17.7 0 32-14.3 32-32V32c0-17.7-14.3-32-32-32H384 96zm0 384H352v64H96c-17.7 0-32-14.3-32-32s14.3-32 32-32zm32-240c0-8.8 7.2-16 16-16H336c8.8 0 16 7.2 16 16s-7.2 16-16 16H144c-8.8 0-16-7.2-16-16zm16 48H336c8.8 0 16 7.2 16 16s-7.2 16-16 16H144c-8.8 0-16-7.2-16-16s7.2-16 16-16z"
                      />
                    </svg>
                    History
                  </router-link>
                  <button type="button" class="panel-chip" @click="copyPublicUrl">
                    <i class="fa-solid fa-share-nodes icon" aria-hidden="true"></i>
                    Share
                  </button>
                </div>

                <p v-if="updatedLabel" class="boat-card-age">{{ updatedLabel }}</p>
              </section>

              <!-- ── INSTRUMENTS DETAIL ──────────────────────── -->
              <div class="instruments-detail">
                <!-- Wind -->
                <section
                  v-if="items_modern.wind.speed !== null && items_modern.wind.speed !== undefined"
                  class="inst-well inst-wind-well"
                >
                  <div class="inst-wind-body">
                    <div class="inst-wind-read">
                      <h3 class="inst-eyebrow">Wind</h3>
                      <p class="inst-hero">
                        <span class="inst-num">{{ items_modern.wind.speed?.toFixed(1) }}</span>
                        <wbr />
                        <span class="inst-unit">kn</span>
                      </p>
                      <p v-if="windDirAbbr" class="inst-sub">
                        From <b>{{ windDirAbbr }}</b> · {{ items_modern.wind.direction }}°
                      </p>
                    </div>
                    <!-- Compass rose -->
                    <svg class="inst-rose" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
                      <circle class="inst-rose-ring" cx="48" cy="48" r="34" />
                      <line class="inst-rose-tick is-cardinal" x1="48" y1="21" x2="48" y2="14" />
                      <line class="inst-rose-tick is-cardinal" x1="75" y1="48" x2="82" y2="48" />
                      <line class="inst-rose-tick is-cardinal" x1="48" y1="75" x2="48" y2="82" />
                      <line class="inst-rose-tick is-cardinal" x1="21" y1="48" x2="14" y2="48" />
                      <line class="inst-rose-tick is-major" x1="62.25" y1="23.32" x2="65" y2="18.56" />
                      <line class="inst-rose-tick is-major" x1="72.68" y1="33.75" x2="77.44" y2="31" />
                      <line class="inst-rose-tick is-major" x1="72.68" y1="62.25" x2="77.44" y2="65" />
                      <line class="inst-rose-tick is-major" x1="62.25" y1="72.68" x2="65" y2="77.44" />
                      <line class="inst-rose-tick is-major" x1="33.75" y1="72.68" x2="31" y2="77.44" />
                      <line class="inst-rose-tick is-major" x1="23.32" y1="62.25" x2="18.56" y2="65" />
                      <line class="inst-rose-tick is-major" x1="23.32" y1="33.75" x2="18.56" y2="31" />
                      <line class="inst-rose-tick is-major" x1="33.75" y1="23.32" x2="31" y2="18.56" />
                      <text class="inst-rose-letter is-north" x="48" y="10">N</text>
                      <text class="inst-rose-letter" x="90" y="52">E</text>
                      <text class="inst-rose-letter" x="48" y="94">S</text>
                      <text class="inst-rose-letter" x="6" y="52">W</text>
                      <g
                        class="inst-pointer"
                        :style="{
                          transform: `rotate(${items_modern.wind.direction ?? 0}deg)`,
                          transformOrigin: '48px 48px',
                        }"
                      >
                        <line class="inst-pointer-shaft" x1="48" y1="19" x2="48" y2="30.5" />
                        <polygon class="inst-pointer-head" points="48,38.5 52.6,30.5 43.4,30.5" />
                        <circle class="inst-pointer-dot" cx="48" cy="14" r="4" />
                        <circle class="inst-pointer-ring" cx="48" cy="14" r="3.2" />
                      </g>
                      <circle class="inst-rose-hub" cx="48" cy="48" r="2.5" />
                    </svg>
                  </div>
                </section>

                <!-- Depth + Battery -->
                <div v-if="items_modern.water.depth || items_modern.battery.charge !== null" class="inst-pair">
                  <section v-if="items_modern.water.depth" class="inst-well">
                    <h3 class="inst-eyebrow">Depth</h3>
                    <p class="inst-fig">{{ items_modern.water.depth }}</p>
                  </section>
                  <section v-if="items_modern.battery.charge !== null" class="inst-well">
                    <h3 class="inst-eyebrow">Battery</h3>
                    <div class="inst-battery-fig">
                      <p class="inst-fig">
                        <span class="inst-num">{{ items_modern.battery.charge }}</span
                        ><span class="inst-unit">%</span>
                      </p>
                      <span v-if="items_modern.battery.voltage" class="inst-aside">
                        <b class="inst-num">{{ items_modern.battery.voltage }}</b> V
                      </span>
                    </div>
                    <div class="inst-meter">
                      <span class="inst-meter-fill" :style="{ width: items_modern.battery.charge + '%' }"></span>
                    </div>
                  </section>
                </div>

                <!-- Barometer -->
                <section v-if="items_modern.pressure.outside || items_modern.outsidepressurehistory" class="inst-well">
                  <h3 class="inst-eyebrow">Barometer</h3>
                  <p v-if="items_modern.pressure.outside" class="inst-fig">
                    <span class="inst-num">{{ items_modern.pressure.outside }}</span
                    ><span class="inst-unit">hPa</span>
                  </p>
                  <div v-if="items_modern.outsidepressurehistory" class="inst-baro-chart">
                    <echartsPressure :series="items_modern.outsidepressurehistory" title="" :theme="currentTheme" />
                  </div>
                </section>

                <!-- Temperature & Humidity -->
                <section
                  v-if="
                    items_modern.temperature.outside ||
                    items_modern.temperature.inside ||
                    items_modern.water.temperature
                  "
                  class="inst-well inst-climate-well"
                >
                  <h3 class="inst-eyebrow">Temperature & Humidity</h3>
                  <div class="inst-climate">
                    <div v-if="items_modern.temperature.outside" class="inst-climate-col">
                      <p class="inst-climate-name">Air</p>
                      <p class="inst-fig-sm">
                        <span class="inst-num">{{ items_modern.temperature.outside }}</span
                        ><span class="inst-unit">{{ tempUnit }}</span>
                      </p>
                      <p v-if="items_modern.humidity.outside" class="inst-humidity">
                        <svg class="inst-drop" viewBox="0 0 384 512" aria-label="Humidity" fill="currentColor">
                          <path
                            d="M192 512C86 512 0 426 0 320C0 228.7 130.2 57.7 166.6 11.3c10.5-13.5 30.3-13.5 40.8 0C243.8 57.7 384 228.7 384 320c0 106-86 192-192 192zm0-64c70.7 0 128-57.3 128-128c0-53.8-80.3-159.9-128-221.1C144.3 160.1 64 266.2 64 320c0 70.7 57.3 128 128 128z"
                          />
                        </svg>
                        {{ items_modern.humidity.outside }}%
                      </p>
                    </div>
                    <div v-if="items_modern.temperature.inside" class="inst-climate-col">
                      <p class="inst-climate-name">Cabin</p>
                      <p class="inst-fig-sm">
                        <span class="inst-num">{{ items_modern.temperature.inside }}</span
                        ><span class="inst-unit">{{ tempUnit }}</span>
                      </p>
                      <p v-if="items_modern.humidity.inside" class="inst-humidity">
                        <svg class="inst-drop" viewBox="0 0 384 512" aria-label="Humidity" fill="currentColor">
                          <path
                            d="M192 512C86 512 0 426 0 320C0 228.7 130.2 57.7 166.6 11.3c10.5-13.5 30.3-13.5 40.8 0C243.8 57.7 384 228.7 384 320c0 106-86 192-192 192zm0-64c70.7 0 128-57.3 128-128c0-53.8-80.3-159.9-128-221.1C144.3 160.1 64 266.2 64 320c0 70.7 57.3 128 128 128z"
                          />
                        </svg>
                        {{ items_modern.humidity.inside }}%
                      </p>
                    </div>
                    <div v-if="items_modern.water.temperature" class="inst-climate-col">
                      <p class="inst-climate-name">Sea</p>
                      <p class="inst-fig-sm">
                        <span class="inst-num">{{ items_modern.water.temperature }}</span
                        ><span class="inst-unit">{{ tempUnit }}</span>
                      </p>
                    </div>
                  </div>
                </section>

                <!-- Solar -->
                <section v-if="items_modern.solar.power !== null" class="inst-well">
                  <h3 class="inst-eyebrow">Solar</h3>
                  <div class="inst-battery-fig">
                    <p class="inst-fig">
                      <span class="inst-num">{{ items_modern.solar.power }}</span
                      ><span class="inst-unit">W</span>
                    </p>
                    <span v-if="items_modern.solar.voltage" class="inst-aside">
                      <b class="inst-num">{{ items_modern.solar.voltage }}</b> V
                    </span>
                  </div>
                </section>

                <!-- Tank -->
                <section v-if="items_modern.tank.level !== null" class="inst-well">
                  <h3 class="inst-eyebrow">Tank Level</h3>
                  <div class="inst-battery-fig">
                    <p class="inst-fig">
                      <span class="inst-num">{{ items_modern.tank.level }}</span
                      ><span class="inst-unit">%</span>
                    </p>
                  </div>
                  <div class="inst-meter">
                    <span class="inst-meter-fill" :style="{ width: items_modern.tank.level + '%' }"></span>
                  </div>
                </section>
              </div>
            </div>
          </template>
        </l-map>
      </template>
    </template>
  </va-card>
</template>

<script setup>
  import 'leaflet/dist/leaflet.css'
  import 'leaflet.sidepanel/dist/leaflet.sidepanel.css'
  import 'leaflet.sidepanel'

  // TODO update setup with lang="ts"
  import { computed, ref, reactive, onMounted } from 'vue'
  import { setAppTitle } from '../../utils/app.js'
  import PostgSail from '../../services/api-client'
  import lMap from '../../components/maps/leafletMap.vue'
  import { useI18n } from 'vue-i18n'
  import { dateFormatUTC, fromNow, nowUTC } from '../../utils/dateFormatter.js'
  import { depthFormatI18n } from '../../utils/distanceFormatter.js'
  import { kelvinToHuman } from '../../utils/temperatureFormatter.js'
  import { pascalToHectoPascal } from '../../utils/presureFormatter.js'
  import { floatToPercentage } from '../../utils/percentageFormatter.js'
  import { default as utils } from '../../utils/utils.js'
  import { useToast } from 'vuestic-ui'
  import { useRoute } from 'vue-router'

  import monitoringDatas from '../../data/monitoring.json'
  import useGlobalStore from '../../stores/global-store'
  import { useVesselStore } from '../../stores/vessel-store'
  import { storeToRefs } from 'pinia'

  import echartsPressure from '../../components/echarts/timeseries.vue'
  import noDataYet from '../../components/noDataScreen.vue'

  const GlobalStore = useGlobalStore()
  const { currentTheme, publicVessel } = storeToRefs(GlobalStore)
  const { t } = useI18n()
  const route = useRoute()
  const { init: initToast } = useToast()

  const vesselStore = useVesselStore()
  const { vesselModel } = storeToRefs(vesselStore)

  const isBusy = ref(false)
  const apiError = ref(null)
  const apiSuccess = ref(null)
  const apiData = reactive({ row: null })
  const nodatayet = ref(false)
  const offline = ref(true)

  const lastLiveFeature = computed(() => {
    if (!apiData.row?.live?.features?.length) return null
    const points = apiData.row.live.features.filter((f) => f.geometry?.type === 'Point')
    return points.length ? points[points.length - 1] : null
  })

  const windDirAbbr = computed(() => {
    return utils.deriveWindDir(items_modern.value.wind?.direction) || null
  })

  const locationProperties = computed(() => {
    if (apiData.row?.live?.properties) return apiData.row.live.properties
    if (lastLiveFeature.value?.properties) return lastLiveFeature.value.properties

    const geojsonFeatures = apiData.row?.geojson?.features
    if (Array.isArray(geojsonFeatures)) {
      const moorageFeature =
        geojsonFeatures.find((feature) => feature?.properties?.stay_code && feature?.properties?.name) ||
        geojsonFeatures.find((feature) => feature?.properties?.name)
      if (moorageFeature?.properties) return moorageFeature.properties
    }

    return apiData.row?.geojson?.properties || null
  })

  const locationName = computed(() => {
    const name = locationProperties.value?.name
    return typeof name === 'string' && name.trim() ? name.trim() : ''
  })

  const statusLabel = computed(() => {
    const status = apiData.row?.status
    const stayCode = locationProperties.value?.stay_code

    if (status === 'anchored' || stayCode === 2) {
      return locationName.value ? `At Anchor in ${locationName.value}` : 'At Anchor'
    }
    if (stayCode === 3) {
      return locationName.value ? `At Mooring Buoy in ${locationName.value}` : 'At Mooring Buoy'
    }
    if (status === 'moored' || stayCode === 4) {
      return locationName.value ? `At Dock in ${locationName.value}` : 'At Dock'
    }
    return 'Underway'
  })

  const statusPillClass = computed(() => {
    const status = apiData.row?.status
    if (status === 'anchored') return 'is-anchored'
    if (status === 'moored') return 'is-moored'
    return 'is-underway'
  })

  const updatedLabel = computed(() => {
    if (!apiData.row?.time) return ''

    const updatedAt = new Date(apiData.row.time)
    if (Number.isNaN(updatedAt.getTime())) return ''

    const elapsedMinutes = Math.max(0, Math.floor((Date.now() - updatedAt.getTime()) / 60000))
    if (elapsedMinutes < 1) return 'Updated just now'
    if (elapsedMinutes < 60) return `Updated ${elapsedMinutes} min ago`

    const elapsedHours = Math.floor(elapsedMinutes / 60)
    if (elapsedHours < 24) return `Updated ${elapsedHours} hr ago`

    const elapsedDays = Math.floor(elapsedHours / 24)
    return `Updated ${elapsedDays} d ago`
  })

  const tempUnit = computed(() => {
    return GlobalStore.imperialUnits
      ? t('monitoring.imperial_units.temperature')
      : t('monitoring.temperature.unitString')
  })

  const items_modern = computed(() => {
    return apiData.row
      ? {
          time: dateFormatUTC(apiData.row.time),
          updated: fromNow(apiData.row.time),
          wind: {
            speed: isNaN(apiData.row.windspeedoverground) ? null : utils.metersToKnots(apiData.row.windspeedoverground),
            direction: utils.radiantToDegrees(apiData.row.winddirectiontrue) || null,
          },
          temperature: {
            inside: kelvinToHuman(apiData.row.insidetemperature) || null,
            outside: kelvinToHuman(apiData.row.outsidetemperature) || null,
          },
          water: {
            depth: depthFormatI18n(apiData.row.depth) || null,
            temperature: kelvinToHuman(apiData.row.watertemperature) || null,
          },
          battery: {
            charge: apiData.row.batterycharge == null ? null : floatToPercentage(apiData.row.batterycharge),
            voltage:
              apiData.row.batteryvoltage == null || isNaN(Number(apiData.row.batteryvoltage))
                ? null
                : parseFloat(apiData.row.batteryvoltage).toFixed(1),
          },
          humidity: {
            inside: floatToPercentage(apiData.row.insidehumidity) || null,
            outside: floatToPercentage(apiData.row.outsidehumidity) || null,
          },
          pressure: {
            inside: pascalToHectoPascal(apiData.row.insidepressure) || null,
            outside: pascalToHectoPascal(apiData.row.outsidepressure) || null,
          },
          solar: {
            voltage:
              apiData.row.solarvoltage == null || isNaN(Number(apiData.row.solarvoltage))
                ? null
                : parseFloat(apiData.row.solarvoltage).toFixed(1),
            power:
              apiData.row.solarpower == null || isNaN(Number(apiData.row.solarpower))
                ? null
                : parseInt(apiData.row.solarpower),
          },
          tank: {
            level: apiData.row.tanklevel == null ? null : floatToPercentage(apiData.row.tanklevel),
          },
          outsidepressurehistory: apiData.row.outsidepressurehistory || null,
          vessel_name: apiData.row.name,
          status: apiData.row.status,
          geojson: apiData.row.geojson,
          live: apiData.row.live,
          alarm: GlobalStore.settings.preferences.alerting,
        }
      : {}
  })

  const mapGeoJsonFeatures = computed(() => {
    if (apiData.row.status != 'moored' && apiData.row.status != 'anchored') {
      return items_modern.value.live.features
    }
    return apiData.row.live ? items_modern.value.live : items_modern.value.geojson
  })

  const copyPublicUrl = async () => {
    const boat = publicVessel.value || route.params.boat
    const publicUrl =
      boat && typeof boat === 'string'
        ? `${window.location.origin}/${boat}/monitoring`
        : `${window.location.origin}/monitoring`

    try {
      await navigator.clipboard.writeText(publicUrl)
      initToast({ message: 'Public monitoring link copied', position: 'top-right', color: 'primary' })
    } catch (error) {
      console.error('Unable to copy public monitoring link', error)
      initToast({ message: 'Unable to copy public monitoring link', position: 'top-right', color: 'danger' })
    }
  }

  onMounted(async () => {
    isBusy.value = true
    apiError.value = null
    const api = new PostgSail()
    try {
      const response = await api.monitoring_live()
      if (Array.isArray(response) && response[0]) {
        apiSuccess.value = true
        offline.value = false
        nodatayet.value = false
        apiData.row = response[0]
        if (apiData.row.name) {
          document.title = setAppTitle(t('monitoring.title') + ': ' + apiData.row.name)
        }
      } else {
        console.warn('monitoring3', response)
        if ((Array.isArray(response) && response.length === 0) || !response[0]) {
          apiSuccess.value = true
          offline.value = true
          nodatayet.value = true
          apiData.row = []
        }
      }
    } catch ({ response }) {
      console.log(response)
      apiError.value = t('monitoring.error')
      if (!import.meta.env.PROD) {
        console.warn('Fallback using sample data from local json...', apiError.value)
        monitoringDatas[0].time = nowUTC()
        apiData.row = monitoringDatas[0]
      }
    } finally {
      isBusy.value = false
    }
  })
</script>

<style lang="scss">
  .app-layout__page:has(.monitoring-map-page) {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
    padding: 0 !important;
  }

  .app-layout__page > .app-layout:has(> .monitoring-map-page) {
    flex: 1 1 0;
    height: auto;
    min-height: 0;
  }

  .monitoring-map-page {
    position: relative;
    flex: 1 1 0;
    min-height: 0;
    overflow: hidden;
  }

  #monitoring-map3 {
    position: absolute;
    inset: 0;
    width: auto;
    height: auto;
  }

  #monitoring-map3 #sidepanel {
    height: 100%;

    .sidepanel-inner-wrapper {
      height: 100%;
    }

    .sidepanel-content-wrapper {
      height: calc(100% - 44px);
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    .sidepanel-content {
      height: auto;
      min-height: 100%;
    }
  }

  /* ── Monitoring panel wrapper ─────────────────────── */
  .monitoring-panel {
    display: flex;
    flex-direction: column;
    font-size: 15px;
    color: var(--va-text-primary);
  }

  /* ── Boat card ────────────────────────────────────── */
  .boat-card {
    padding: 14px 16px 12px;
    border-bottom: 1px solid var(--va-background-border, rgba(0, 0, 0, 0.1));
  }

  /* ── Status pill ──────────────────────────────────── */
  .status-line {
    margin-bottom: 6px;
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px 5px 9px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.4;

    .icon {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
    }

    &.is-moored {
      background: rgba(59, 130, 246, 0.12);
      color: #2563eb;
    }
    &.is-anchored {
      background: rgba(234, 179, 8, 0.14);
      color: #b45309;
    }
    &.is-underway {
      background: rgba(34, 197, 94, 0.12);
      color: #15803d;
    }

    .dark & {
      &.is-moored {
        color: #93c5fd;
      }
      &.is-anchored {
        color: #fcd34d;
      }
      &.is-underway {
        color: #86efac;
      }
    }
  }

  /* ── Vessel model sub-line ────────────────────────── */
  .boat-sub {
    font-size: 13px;
    color: var(--va-text-secondary);
    margin: 0 0 10px;
    font-style: italic;
  }

  /* ── Panel chips ──────────────────────────────────── */
  .panel-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 8px;
  }

  .panel-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 500;
    border: 1px solid var(--va-background-border, rgba(0, 0, 0, 0.15));
    background: transparent;
    color: var(--va-text-secondary);
    cursor: pointer;
    text-decoration: none;
    appearance: none;
    font-family: inherit;
    transition: background 0.15s, color 0.15s;

    .icon {
      width: 13px;
      height: 13px;
    }

    &:hover {
      background: var(--va-background-element);
      color: var(--va-text-primary);
    }

    &.is-open {
      background: var(--va-primary);
      color: #fff;
      border-color: var(--va-primary);
    }
  }

  /* ── Last-updated line ────────────────────────────── */
  .boat-card-age {
    font-size: 12px;
    color: var(--va-text-secondary);
    margin: 0;
  }

  /* ── Instruments detail container ─────────────────── */
  .instruments-detail {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 10px;
    background: transparent;
  }

  /* ── Instrument well ──────────────────────────────── */
  .inst-well {
    padding: 10px 14px;
    background: #f3f7fb;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 10px;
  }

  .dark .inst-well {
    background: #111827;
    border-color: rgba(255, 255, 255, 0.09);
  }

  .inst-eyebrow {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--va-text-secondary);
    font-weight: 600;
    margin: 0 0 5px;
  }

  /* ── Wind section ─────────────────────────────────── */
  .inst-wind-well {
    padding-bottom: 12px;
  }

  .inst-wind-body {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .inst-wind-read {
    flex: 1;
    min-width: 0;
  }

  /* ── Large hero figure (wind speed) ───────────────── */
  .inst-hero {
    margin: 0 0 3px;
    line-height: 1;

    .inst-num {
      font-size: 36px;
      font-weight: 300;
      letter-spacing: -0.02em;
    }

    .inst-unit {
      font-size: 17px;
      color: var(--va-text-secondary);
      margin-left: 3px;
    }
  }

  /* ── Standard figure ──────────────────────────────── */
  .inst-fig {
    margin: 0;
    line-height: 1.25;

    .inst-num {
      font-size: 26px;
      font-weight: 300;
    }

    .inst-unit {
      font-size: 13px;
      color: var(--va-text-secondary);
      margin-left: 1px;
    }
  }

  /* ── Small figure (climate) ───────────────────────── */
  .inst-fig-sm {
    margin: 1px 0;

    .inst-num {
      font-size: 20px;
      font-weight: 400;
    }

    .inst-unit {
      font-size: 12px;
      color: var(--va-text-secondary);
    }
  }

  .inst-sub {
    font-size: 13px;
    color: var(--va-text-secondary);
    margin: 3px 0 0;
  }

  /* ── Compass rose ─────────────────────────────────── */
  .inst-rose {
    width: 104px;
    height: 104px;
    flex-shrink: 0;
    color: var(--va-text-primary);
  }

  .inst-rose-ring {
    fill: none;
    stroke: currentColor;
    stroke-width: 0.75;
    opacity: 0.18;
  }

  .inst-rose-tick {
    stroke: currentColor;
    stroke-width: 1.2;
    opacity: 0.25;

    &.is-cardinal {
      opacity: 0.55;
      stroke-width: 1.5;
    }

    &.is-major {
      opacity: 0.38;
    }
  }

  .inst-rose-letter {
    font-size: 8.5px;
    text-anchor: middle;
    dominant-baseline: middle;
    fill: currentColor;
    opacity: 0.45;
    font-weight: 600;

    &.is-north {
      opacity: 1;
      fill: var(--va-primary);
    }
  }

  .inst-pointer {
    transition: transform 0.4s ease;
  }

  .inst-pointer-shaft {
    stroke: var(--va-primary);
    stroke-width: 2.5;
    stroke-linecap: round;
  }

  .inst-pointer-head {
    fill: var(--va-primary);
  }

  .inst-pointer-dot {
    fill: var(--va-primary);
  }

  .inst-pointer-ring {
    fill: none;
    stroke: var(--va-background-primary, #fff);
    stroke-width: 1.2;
  }

  .inst-rose-hub {
    fill: currentColor;
    opacity: 0.35;
  }

  /* ── Paired wells (depth / battery) ──────────────── */
  .inst-pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    background: transparent;

    .inst-well {
      padding: 10px 12px;
    }
  }

  /* ── Battery ──────────────────────────────────────── */
  .inst-battery-fig {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 4px;
  }

  .inst-aside {
    font-size: 13px;
    color: var(--va-text-secondary);
    white-space: nowrap;
  }

  .inst-meter {
    height: 4px;
    border-radius: 2px;
    background: var(--va-background-border, rgba(0, 0, 0, 0.1));
    overflow: hidden;
  }

  .inst-meter-fill {
    display: block;
    height: 100%;
    border-radius: 2px;
    background: var(--va-primary);
    transition: width 0.4s ease;
  }

  /* ── Barometer ────────────────────────────────────── */
  .inst-baro-chart {
    margin-top: 6px;
    height: 72px;
    width: 100%;
  }

  /* ── Climate grid ─────────────────────────────────── */
  .inst-climate-well .inst-eyebrow {
    margin-bottom: 8px;
  }

  .inst-climate {
    display: flex;
    gap: 10px;
  }

  .inst-climate-col {
    flex: 1;
    min-width: 0;
  }

  .inst-climate-name {
    font-size: 12px;
    color: var(--va-text-secondary);
    margin: 0 0 2px;
    font-weight: 500;
  }

  .inst-humidity {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    color: var(--va-text-secondary);
    margin: 2px 0 0;
  }

  .inst-drop {
    width: 10px;
    height: 13px;
    flex-shrink: 0;
    color: var(--va-primary);
  }
</style>
