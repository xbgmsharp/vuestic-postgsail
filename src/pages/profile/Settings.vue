<template>
  <div class="flex flex-col space-y-6 md:space-y-4 text-black dark:text-white">
    <va-card>
      <va-card-title>
        {{ t('profile.title') }}
      </va-card-title>
      <va-card-content>
        <!-- Mobile: select dropdown replaces horizontal tab bar -->
        <va-select
          v-if="isMobile"
          v-model="activeTabName"
          :options="tabOptions"
          value-by="value"
          text-by="label"
          outline
          class="w-full mb-2"
        />
        <va-tabs v-else v-model="activeTabName" grow>
          <template #tabs>
            <va-tab name="OverviewTab">{{ t('profile.tabs.overview.title') }}</va-tab>
            <va-tab name="SharingTab">{{ t('profile.tabs.sharing.title') }}</va-tab>
            <va-tab name="StaysTypeTab">{{ t('profile.stays_type.title') }}</va-tab>
            <va-tab name="NotificationsTab">{{ t('profile.tabs.notifications.title') }}</va-tab>
            <va-tab name="AlertingTab">{{ t('profile.tabs.alerting.title') }}</va-tab>
            <va-tab name="IntegrationsTab">{{ t('profile.tabs.integrations.title') }}</va-tab>
          </template>
        </va-tabs>
        <va-separator />
        <div class="max-w-full overflow-x-hidden pt-4">
          <component :is="tabs[activeTabName]" @submit="submit" />
        </div>
      </va-card-content>
    </va-card>
  </div>
</template>

<script lang="ts" setup>
  import { defineAsyncComponent, ref, computed, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { storeToRefs } from 'pinia'
  import { useRoute } from 'vue-router'
  import { useGlobalStore } from '../../stores/global-store'

  const { t } = useI18n()
  const { isMobile } = storeToRefs(useGlobalStore())
  const route = useRoute()

  const tabOptions = computed(() => [
    { value: 'OverviewTab', label: t('profile.tabs.overview.title') },
    { value: 'SharingTab', label: t('profile.tabs.sharing.title') },
    { value: 'StaysTypeTab', label: t('profile.stays_type.title') },
    { value: 'NotificationsTab', label: t('profile.tabs.notifications.title') },
    { value: 'AlertingTab', label: t('profile.tabs.alerting.title') },
    { value: 'IntegrationsTab', label: t('profile.tabs.integrations.title') },
  ])

  const tabs = {
    OverviewTab: defineAsyncComponent(() => import('./Overview.vue')),
    SharingTab: defineAsyncComponent(() => import('./Sharing.vue')),
    StaysTypeTab: defineAsyncComponent(() => import('./StaysType.vue')),
    NotificationsTab: defineAsyncComponent(() => import('./Notifications.vue')),
    AlertingTab: defineAsyncComponent(() => import('./Alerting.vue')),
    IntegrationsTab: defineAsyncComponent(() => import('./Integrations.vue')),
  }

  const emit = defineEmits<{
    (e: 'submit', data: any): void
  }>()

  const activeTabName = ref<keyof typeof tabs>(
    typeof route.query.tab === 'string' && route.query.tab in tabs
      ? (route.query.tab as keyof typeof tabs)
      : 'OverviewTab',
  )

  watch(
    () => route.query.tab,
    (tab) => {
      if (typeof tab === 'string' && tab in tabs) activeTabName.value = tab as keyof typeof tabs
    },
  )

  function submit(data: any) {
    emit('submit', data)
  }
</script>
