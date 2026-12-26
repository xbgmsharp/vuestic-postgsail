<template>
  <div class="flex flex-col space-y-6">
    <p class="text-sm va-text-secondary">{{ t('profile.notification_options.safety') }}</p>
    <p class="text-sm va-text-secondary">{{ t('profile.notification_options.help') }}</p>

    <section class="p-4 bg-backgroundSecondary rounded-lg">
      <h3 class="h3 mb-4">{{ t('profile.tabs.notifications.title') }}</h3>
      <div class="pl-4 border-l-2 border-primary">
        <p class="text-sm va-text-secondary mb-4">{{ t('profile.notification_options.channel_help') }}</p>
        <VaAlert v-if="loadError" color="danger" class="mb-4">
          {{ t('profile.notification_options.load_error') }}
          <VaButton class="ml-2" size="small" :loading="loadingSettings" @click="loadSettings">
            {{ t('profile.notification_options.retry') }}
          </VaButton>
        </VaAlert>
        <div
          v-if="notifications"
          class="notification-matrix"
          role="table"
          :aria-label="t('profile.notification_options.matrix')"
        >
          <div class="notification-matrix-row notification-matrix-head" role="row">
            <span role="columnheader">{{ t('profile.notification_options.type') }}</span>
            <span class="notification-channel" role="columnheader">
              <span>{{ t('profile.notification_options.email') }}</span>
              <VaSwitch
                :model-value="notifications.email.enabled"
                :aria-label="t('profile.email_notifications')"
                :disabled="loadingSettings || saving || globalStore.readOnly"
                size="small"
                outline
                @update:model-value="savePreference('email', 'enabled', $event)"
              />
            </span>
            <span class="notification-channel" role="columnheader">
              <span>{{ t('profile.notification_options.phone') }}</span>
              <VaSwitch
                :model-value="notifications.phone.enabled"
                :aria-label="t('profile.phone_notifications')"
                :disabled="loadingSettings || saving || globalStore.readOnly"
                size="small"
                outline
                @update:model-value="savePreference('phone', 'enabled', $event)"
              />
            </span>
          </div>
          <div v-for="section in sections" :key="section.key" class="notification-section" role="rowgroup">
            <div class="notification-group" role="row">
              <span role="cell">{{ t(`profile.notification_options.${section.key}`) }}</span>
            </div>
            <div>
              <div v-for="row in section.rows" :key="row" class="notification-matrix-row" role="row">
                <span class="notification-type" role="cell">
                  <span class="font-semibold">{{ t(`profile.notification_options.${row}`) }}</span>
                  <span class="text-sm va-text-secondary">{{ t(`profile.notification_options.${row}_help`) }}</span>
                </span>
                <span v-for="channel in channels" :key="channel" class="notification-cell" role="cell">
                  <VaSwitch
                    :model-value="notifications[channel][row]"
                    :aria-label="
                      t('profile.notification_options.switch_label', {
                        type: t(`profile.notification_options.${row}`),
                        channel: t(`profile.notification_options.${channel}`),
                      })
                    "
                    :disabled="loadingSettings || saving || globalStore.readOnly"
                    size="small"
                    outline
                    @update:model-value="savePreference(channel, row, $event)"
                  />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="flex flex-col p-4 space-y-4 bg-backgroundSecondary rounded-lg">
      <h3 class="h3 mb-4">{{ t('profile.phone_notifications') }}</h3>
      <div class="flex flex-col space-y-4 pl-4 border-l-2 border-primary">
        <p class="text-sm va-text-secondary">{{ t('profile.msg.phone_notifications') }}</p>
        <div class="flex flex-col space-y-2">
          <span class="text-regularMedium font-semibold">{{ t('profile.pushover.pushover') }}</span>
          <p class="text-sm va-text-secondary">{{ t('profile.msg.pushover') }}</p>
          <div v-if="settings.preferences.pushover_user_key" class="flex items-center space-x-2">
            <VaIcon name="check_circle" color="success" />
            <span class="text-sm font-semibold text-success">{{ t('profile.pushover.connected') }}</span>
          </div>
          <VaButton
            v-else-if="pushoverLink"
            preset="secondary"
            icon="open_in_new"
            :href="pushoverLink"
            target="_blank"
            rel="noopener noreferrer"
            :disabled="globalStore.readOnly"
            class="self-start"
          >
            {{ t('profile.pushover.link') }}
          </VaButton>
          <div v-else>
            <VaButton
              preset="secondary"
              icon="link"
              :loading="linkLoading"
              :disabled="globalStore.readOnly"
              class="self-start"
              @click="loadPushoverLink"
            >
              {{ t('profile.pushover.link') }}
            </VaButton>
          </div>
        </div>
        <div class="flex flex-col space-y-2">
          <span class="text-regularMedium font-semibold">{{ t('profile.telegram_bot.telegram_bot') }}</span>
          <p class="text-sm va-text-secondary">{{ t('profile.msg.telegram_bot') }}</p>
          <div
            v-if="settings.preferences.telegram && settings.preferences.telegram.from"
            class="flex items-center space-x-2"
          >
            <VaIcon name="check_circle" color="success" />
            <span class="text-sm font-semibold text-success">{{ t('profile.telegram_bot.connected') }}</span>
          </div>
          <VaButton
            v-else
            preset="secondary"
            icon="send"
            href="https://t.me/pgsail_bot"
            target="_blank"
            rel="noopener noreferrer"
            :disabled="globalStore.readOnly"
            class="self-start"
          >
            {{ t('profile.telegram_bot.link') }}
          </VaButton>
        </div>
      </div>
    </section>

    <section class="p-4 bg-backgroundSecondary rounded-lg">
      <h3 class="h3 mb-4">
        {{ t('profile.notification_options.product_updates') }}
      </h3>
      <div class="product-update-row pl-4 border-l-2 border-primary">
        <div class="flex flex-col gap-1 min-w-0">
          <h3 class="h3 mb-4">
            {{ t('profile.notification_options.occasional_product_updates') }}
          </h3>
          <span class="text-sm va-text-secondary">
            {{ t('profile.notification_options.occasional_product_updates_help') }}
          </span>
        </div>
        <VaSwitch
          :model-value="true"
          :aria-label="t('profile.notification_options.occasional_product_updates_aria')"
          disabled
          size="small"
          outline
        />
      </div>
    </section>

    <section class="p-4 bg-backgroundSecondary rounded-lg">
      <h3 class="h3 mb-4">
        {{ t('profile.notification_options.webhook_notifications') }}
      </h3>
      <div class="webhook-row pl-4 border-l-2 border-primary">
        <div class="flex flex-col gap-1 min-w-0">
          <div class="flex items-center gap-2">
            <h3 class="h3 mb-4 va-text-secondary">{{ t('profile.notification_options.webhooks') }}</h3>
            <VaChip size="small" preset="secondary" class="webhook-coming">
              {{ t('profile.notification_options.coming') }}
            </VaChip>
          </div>
          <span class="text-sm va-text-secondary">
            {{ t('profile.notification_options.webhooks_help') }}
          </span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
  import { ref, computed, onBeforeMount } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { storeToRefs } from 'pinia'
  import { useToast } from 'vuestic-ui'
  import { useGlobalStore } from '../../stores/global-store'
  import PostgSail from '../../services/api-client'
  import deepMerge from '../../utils/deepMerge'

  const { t } = useI18n()
  const { init: initToast } = useToast()
  const globalStore = useGlobalStore()
  const { settings } = storeToRefs(globalStore)
  const notifications = ref(null)
  const loadingSettings = ref(false)
  const loadError = ref(false)
  const saving = ref(false)
  const linkLoading = ref(false)
  const pushoverLink = ref('')
  const channels = ['email', 'phone']
  const sections = computed(() => {
    const rows = Object.keys(notifications.value?.email ?? {}).filter(
      (key) => key !== 'enabled' && typeof notifications.value?.phone?.[key] === 'boolean',
    )
    return [
      { key: 'boat', rows: rows.filter((key) => key !== 'friends') },
      { key: 'boaters', rows: rows.filter((key) => key === 'friends') },
    ].filter((section) => section.rows.length)
  })

  async function readSettings() {
    const response = await new PostgSail().settings()
    const preferences = response?.settings?.preferences
    const result = preferences?.notifications
    if (!channels.every((channel) => typeof result?.[channel]?.enabled === 'boolean')) {
      throw new Error('Invalid notification settings response')
    }
    deepMerge(settings.value, response.settings)
    notifications.value = result
    settings.value.preferences.notifications = result
    return result
  }

  async function loadSettings() {
    loadingSettings.value = true
    loadError.value = false
    try {
      await readSettings()
    } catch (error) {
      notifications.value = null
      loadError.value = true
      console.error('Error loading notification settings', error)
    } finally {
      loadingSettings.value = false
    }
  }

  onBeforeMount(loadSettings)

  async function savePreference(channel, field, value) {
    if (globalStore.readOnly) return
    saving.value = true
    try {
      const response = await globalStore.updatePref(`notifications,${channel},${field}`, value)
      if (response !== true) throw new Error('Failed to update notification preference')
      let updated
      try {
        updated = await readSettings()
      } catch (error) {
        notifications.value = null
        loadError.value = true
        throw error
      }
      if (updated[channel][field] !== value) throw new Error('Notification preference was not saved')
      initToast({ message: t('profile.notification_options.saved'), position: 'top-right', color: 'success' })
    } catch (error) {
      console.error('Error updating notification preference', error)
      initToast({ message: t('profile.notification_options.save_error'), position: 'top-right', color: 'danger' })
    } finally {
      saving.value = false
    }
  }

  async function loadPushoverLink() {
    if (globalStore.readOnly) return
    linkLoading.value = true
    try {
      const response = await new PostgSail().pushover_link()
      if (!response?.pushover_link?.link) throw new Error('Missing Pushover subscription link')
      pushoverLink.value = response.pushover_link.link
    } catch (error) {
      console.error('Error generating Pushover subscription link', error)
      initToast({ message: t('profile.notification_options.link_error'), position: 'top-right', color: 'danger' })
    } finally {
      linkLoading.value = false
    }
  }
</script>

<style scoped>
  .notification-matrix {
    container-type: inline-size;
  }

  .notification-matrix-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 4.5rem 6rem;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 0;
  }

  .notification-matrix-head {
    font-weight: 600;
    padding-left: calc(1rem + 2px);
    overflow-wrap: anywhere;
  }

  .notification-channel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
    text-align: center;
    overflow-wrap: anywhere;
  }

  .notification-channel > span {
    max-width: 100%;
    white-space: nowrap;
  }

  .notification-section {
    margin-top: 1.5rem;
  }

  .notification-group {
    padding-bottom: 0.5rem;
    font-weight: 600;
  }

  .notification-type {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .notification-cell {
    text-align: center;
  }

  .product-update-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 1rem;
  }

  .webhook-row {
    opacity: 0.65;
  }

  .webhook-coming {
    opacity: 0.85;
  }

  @container (max-width: 32rem) {
    .notification-section .notification-type {
      grid-column: 1 / -1;
    }

    .notification-section .notification-cell:nth-child(2) {
      grid-column: 2;
    }
  }
</style>
