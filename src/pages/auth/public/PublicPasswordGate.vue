<template>
  <div class="public-gate flex items-center justify-center" style="min-height: 60vh">
    <va-card class="w-full" style="max-width: 24rem">
      <va-card-title class="flex items-center gap-2">
        <va-icon name="lock" />
        {{ t('public.gate.title') }}
      </va-card-title>
      <va-card-content>
        <p class="mb-4" style="font-size: 0.875rem">{{ t('public.gate.description') }}</p>
        <va-input
          v-model="password"
          type="password"
          :label="t('auth.password')"
          :error="!!errorMsg"
          :error-messages="errorMsg ? [errorMsg] : []"
          class="w-full"
          @keyup.enter="submit"
        />
      </va-card-content>
      <va-card-actions align="right">
        <va-button :loading="loading" @click="submit">
          {{ t('public.gate.submit') }}
        </va-button>
      </va-card-actions>
    </va-card>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useGlobalStore } from '../../../stores/global-store'
  import { useVesselStore } from '../../../stores/vessel-store'

  const { t } = useI18n()
  const GlobalStore = useGlobalStore()
  const VesselStore = useVesselStore()

  const password = ref('')
  const loading = ref(false)
  const errorMsg = ref('')

  async function submit() {
    if (!password.value) return
    const ctx = GlobalStore.publicPasswordContext
    if (!ctx) return
    loading.value = true
    errorMsg.value = ''
    try {
      const result = await GlobalStore.is_public(ctx.boat, ctx.type, ctx.id, password.value)
      if (result === true) {
        await VesselStore.fetchVessel()
        GlobalStore.checkPublicCapabilities(ctx.boat)
      } else {
        errorMsg.value = t('public.gate.wrong_password')
        password.value = ''
      }
    } finally {
      loading.value = false
    }
  }
</script>
