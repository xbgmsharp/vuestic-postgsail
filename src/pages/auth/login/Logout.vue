<template>
  <va-inner-loading :loading="true">
    <p>{{ $t('auth.logout') }}</p>
  </va-inner-loading>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'
  import { useGlobalStore } from '../../../stores/global-store'
  import PostgSail from '../../../services/api-client'
  import { isKeycloakEnabled, initiateLogout } from '../../../services/keycloak'

  const router = useRouter()

  useGlobalStore().logout()
  new PostgSail().setBearerAuth('')

  if (isKeycloakEnabled()) {
    initiateLogout() // redirects to Keycloak end-session, then back to /login
  } else {
    console.debug('Logout router push login')
    router.push({ name: 'login', query: { is401: '1' } })
  }
</script>
