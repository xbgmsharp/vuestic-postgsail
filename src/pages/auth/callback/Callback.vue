<template>
  <div class="auth-layout grid grid-cols-12 content-center justify-center min-h-screen">
    <div class="col-span-12 flex flex-col items-center justify-center gap-4 p-8">
      <va-inner-loading :loading="!error" size="large" />
      <va-alert v-if="error" color="danger" outline class="max-w-md">
        {{ error }}
        <template #appendInner>
          <router-link :to="{ name: 'login' }" class="va-link ml-2">{{ $t('auth.login') }}</router-link>
        </template>
      </va-alert>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { useRouter, useRoute } from 'vue-router'
  import { useGlobalStore } from '../../../stores/global-store'
  import PostgSail from '../../../services/api-client'
  import { handleCallback, initiateLogin, StaleCallbackError } from '../../../services/keycloak'

  const router = useRouter()
  const route = useRoute()
  const globalStore = useGlobalStore()
  const error = ref<string | null>(null)

  onMounted(async () => {
    const code = route.query.code as string | undefined
    const state = route.query.state as string | undefined
    const errorParam = route.query.error as string | undefined

    if (errorParam) {
      error.value = `Keycloak error: ${route.query.error_description || errorParam}`
      return
    }

    if (!code || !state) {
      error.value = 'Missing authorization code — please try again.'
      return
    }

    try {
      const { accessToken, nextPath } = await handleCallback(code, state)

      // Remove consumed code/state from the URL so a page refresh doesn't replay
      // an already-exchanged authorization code (which would produce a stale callback).
      history.replaceState(null, '', window.location.pathname)

      sessionStorage.removeItem('kc_auth_retry')

      // Store the KC token as the session token — it IS the bearer credential
      const api = new PostgSail()
      api.setBearerAuth(globalStore.login(accessToken, true))

      // Provision/sync the user on the backend (204, no return value)
      await api.oauth()

      await globalStore.fetchSettings(true)

      if (nextPath) {
        router.push({ path: nextPath })
      } else {
        router.push({ name: globalStore.preferredHomepage })
      }
    } catch (err: any) {
      if (err instanceof StaleCallbackError) {
        // No PKCE session — stale callback (forgot-password email link in a new tab,
        // bookmarked URL, cleared storage, etc.). KC has an SSO session by now so the
        // fresh login round-trips silently. Guard against an infinite loop in case the
        // callback itself is broken for another reason.
        if (!sessionStorage.getItem('kc_auth_retry')) {
          sessionStorage.setItem('kc_auth_retry', '1')
          await initiateLogin()
        } else {
          sessionStorage.removeItem('kc_auth_retry')
          error.value = 'Authentication failed — please try again.'
        }
        return
      }
      console.error('OAuth callback error:', err)
      error.value = err?.message || 'Authentication failed — please try again.'
    }
  })
</script>
