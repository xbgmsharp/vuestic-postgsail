<template>
  <div class="alerting-layout flex flex-col space-y-6">
    <p class="text-sm va-text-secondary">
      {{ t('profile.notification_options.safety') }}
    </p>

    <section class="p-4 bg-backgroundSecondary rounded-lg">
      <h3 class="h3 mb-4">{{ t('profile.alerting') }}</h3>
      <div class="pl-4 border-l-2 border-primary">
        <div class="alerting-master-row">
          <div class="flex flex-col gap-1 min-w-0">
            <span class="text-regularMedium font-semibold">{{ t('profile.alerting') }}</span>
            <span class="text-sm va-text-secondary">
              {{ t('profile.msg.alerting_info') }}
              <RouterLink class="text-primary hover:underline" to="/profile?tab=NotificationsTab">
                {{ t('profile.alerting_layout.notifications') }}
              </RouterLink>
            </span>
          </div>
          <VaSwitch
            v-model="settings.preferences.alerting.enabled"
            aria-label="Alerting"
            size="small"
            outline
            :disabled="GlobalStore.readOnly"
            @update:modelValue="toggleAlerting"
          />
        </div>
      </div>
    </section>

    <template v-if="settings.preferences.alerting.enabled">
      <p class="text-sm va-text-secondary">
        {{ t('profile.alerting_layout.threshold_help') }}
      </p>

      <section class="p-4 bg-backgroundSecondary rounded-lg">
        <h3 class="h3 mb-4">{{ t('profile.alerting_layout.general') }}</h3>
        <div class="alerting-card pl-4 border-l-2 border-primary">
          <div class="alerting-row">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="text-regularMedium font-semibold">{{ t('profile.min_notification_interval') }}</span>
              <span class="text-sm va-text-secondary">{{ t('profile.msg.min_notification_interval') }}</span>
            </div>
            <VaInput
              v-model.number="settings.preferences.alerting.min_notification_interval"
              mask="numeral"
              :aria-label="t('profile.min_notification_interval')"
              outline
              class="alerting-input"
              :disabled="GlobalStore.readOnly"
              @change="UpdateVessel('alerting', settings.preferences.alerting)"
            />
          </div>
        </div>
      </section>

      <section class="p-4 bg-backgroundSecondary rounded-lg">
        <h3 class="h3 mb-4">{{ t('profile.alerting_layout.weather') }}</h3>
        <div class="alerting-card pl-4 border-l-2 border-primary">
          <div class="alerting-row">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="text-regularMedium font-semibold">{{ t('profile.high_wind_speed_threshold') }}</span>
              <span class="text-sm va-text-secondary">{{ t('profile.alerting_layout.wind_help') }}</span>
            </div>
            <VaInput
              v-model.number="settings.preferences.alerting.high_wind_speed_threshold"
              mask="numeral"
              :aria-label="t('profile.high_wind_speed_threshold')"
              outline
              class="alerting-input"
              :disabled="GlobalStore.readOnly"
              @change="UpdateVessel('alerting', settings.preferences.alerting)"
            />
          </div>
          <div class="alerting-row">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="text-regularMedium font-semibold">{{ t('profile.low_pressure_threshold') }}</span>
              <span class="text-sm va-text-secondary">{{ t('profile.alerting_layout.pressure_help') }}</span>
            </div>
            <VaInput
              v-model.number="settings.preferences.alerting.low_pressure_threshold"
              mask="numeral"
              :aria-label="t('profile.low_pressure_threshold')"
              outline
              class="alerting-input"
              :disabled="GlobalStore.readOnly"
              @change="UpdateVessel('alerting', settings.preferences.alerting)"
            />
          </div>
          <div class="alerting-row">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="text-regularMedium font-semibold">{{ t('profile.high_pressure_drop_threshold') }}</span>
              <span class="text-sm va-text-secondary">{{ t('profile.alerting_layout.pressure_drop_help') }}</span>
            </div>
            <VaInput
              v-model.number="settings.preferences.alerting.high_pressure_drop_threshold"
              mask="numeral"
              :aria-label="t('profile.high_pressure_drop_threshold')"
              outline
              class="alerting-input"
              :disabled="GlobalStore.readOnly"
              @change="UpdateVessel('alerting', settings.preferences.alerting)"
            />
          </div>
        </div>
      </section>

      <section class="p-4 bg-backgroundSecondary rounded-lg">
        <h3 class="h3 mb-4">{{ t('profile.alerting_layout.temperature') }}</h3>
        <div class="alerting-card pl-4 border-l-2 border-primary">
          <div class="alerting-row">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="text-regularMedium font-semibold">{{ t('profile.low_outdoor_temperature_threshold') }}</span>
              <span class="text-sm va-text-secondary">{{ t('profile.alerting_layout.outdoor_temperature_help') }}</span>
            </div>
            <VaInput
              v-model.number="settings.preferences.alerting.low_outdoor_temperature_threshold"
              mask="numeral"
              :aria-label="t('profile.low_outdoor_temperature_threshold')"
              outline
              class="alerting-input"
              :disabled="GlobalStore.readOnly"
              @change="UpdateVessel('alerting', settings.preferences.alerting)"
            />
          </div>
          <div class="alerting-row">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="text-regularMedium font-semibold">{{ t('profile.low_indoor_temperature_threshold') }}</span>
              <span class="text-sm va-text-secondary">{{ t('profile.alerting_layout.indoor_temperature_help') }}</span>
            </div>
            <VaInput
              v-model.number="settings.preferences.alerting.low_indoor_temperature_threshold"
              mask="numeral"
              :aria-label="t('profile.low_indoor_temperature_threshold')"
              outline
              class="alerting-input"
              :disabled="GlobalStore.readOnly"
              @change="UpdateVessel('alerting', settings.preferences.alerting)"
            />
          </div>
          <div class="alerting-row">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="text-regularMedium font-semibold">{{ t('profile.low_water_temperature_threshold') }}</span>
              <span class="text-sm va-text-secondary">{{ t('profile.alerting_layout.water_temperature_help') }}</span>
            </div>
            <VaInput
              v-model.number="settings.preferences.alerting.low_water_temperature_threshold"
              mask="numeral"
              :aria-label="t('profile.low_water_temperature_threshold')"
              outline
              class="alerting-input"
              :disabled="GlobalStore.readOnly"
              @change="UpdateVessel('alerting', settings.preferences.alerting)"
            />
          </div>
        </div>
      </section>

      <section class="p-4 bg-backgroundSecondary rounded-lg">
        <h3 class="h3 mb-4">{{ t('profile.alerting_layout.depth_battery') }}</h3>
        <div class="alerting-card pl-4 border-l-2 border-primary">
          <div class="alerting-row">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="text-regularMedium font-semibold">{{ t('profile.low_water_depth_threshold') }}</span>
              <span class="text-sm va-text-secondary">{{ t('profile.alerting_layout.water_depth_help') }}</span>
            </div>
            <VaInput
              v-model.number="settings.preferences.alerting.low_water_depth_threshold"
              mask="numeral"
              :aria-label="t('profile.low_water_depth_threshold')"
              outline
              class="alerting-input"
              :disabled="GlobalStore.readOnly"
              @change="UpdateVessel('alerting', settings.preferences.alerting)"
            />
          </div>
          <div class="alerting-row">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="text-regularMedium font-semibold">{{ t('profile.low_battery_charge_threshold') }}</span>
              <span class="text-sm va-text-secondary">{{ t('profile.alerting_layout.battery_charge_help') }}</span>
            </div>
            <VaInput
              v-model.number="settings.preferences.alerting.low_battery_charge_threshold"
              mask="numeral"
              :aria-label="t('profile.low_battery_charge_threshold')"
              outline
              class="alerting-input"
              :disabled="GlobalStore.readOnly"
              @change="UpdateVessel('alerting', settings.preferences.alerting)"
            />
          </div>
          <div class="alerting-row">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="text-regularMedium font-semibold">{{ t('profile.low_battery_voltage_threshold') }}</span>
              <span class="text-sm va-text-secondary">{{ t('profile.alerting_layout.battery_voltage_help') }}</span>
            </div>
            <VaInput
              v-model.number="settings.preferences.alerting.low_battery_voltage_threshold"
              mask="numeral"
              :aria-label="t('profile.low_battery_voltage_threshold')"
              outline
              class="alerting-input"
              :disabled="GlobalStore.readOnly"
              @change="UpdateVessel('alerting', settings.preferences.alerting)"
            />
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
  import { useI18n } from 'vue-i18n'
  import { onBeforeMount } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useGlobalStore } from '../../stores/global-store'
  import { useToast } from 'vuestic-ui'

  const { t } = useI18n()
  const { init: initToast } = useToast()
  const GlobalStore = useGlobalStore()
  const { settings } = storeToRefs(GlobalStore)
  const { fetchSettings, updateVessel } = GlobalStore

  onBeforeMount(async () => {
    await fetchSettings()
  })

  const UpdateVessel = async (key, value) => {
    if (GlobalStore.readOnly || !key || typeof value === 'undefined') return
    const response = await updateVessel(key, value)
    initToast({
      message: response ? 'Successfully updated' : 'Error updating',
      position: 'top-right',
      color: response ? 'success' : 'warning',
    })
  }

  const toggleAlerting = (enabled) => {
    settings.value.preferences.alerting.enabled = enabled
    UpdateVessel('alerting', settings.value.preferences.alerting)
  }
</script>

<style scoped>
  .alerting-layout {
    container-type: inline-size;
  }

  .alerting-master-row,
  .alerting-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(8rem, 11rem);
    align-items: center;
    gap: 1rem;
  }

  .alerting-card {
    display: flex;
    flex-direction: column;
  }

  .alerting-row {
    padding: 0.75rem 0;
  }

  .alerting-row + .alerting-row {
    border-top: 1px solid rgb(128 128 128 / 0.15);
  }

  .alerting-input {
    width: 100%;
  }

  @container (max-width: 32rem) {
    .alerting-master-row,
    .alerting-row {
      grid-template-columns: minmax(0, 1fr) auto;
    }

    .alerting-input {
      width: 8rem;
    }
  }
</style>
