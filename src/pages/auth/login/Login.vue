<template>
  <va-inner-loading :loading="isBusy">
    <!-- Keycloak SSO (SaaS) -->
    <template v-if="kcEnabled">
      <va-alert v-if="tokenExpired" color="warning" outline class="mb-4">
        {{ $t('auth.errors.expired_session') }}
      </va-alert>

      <div class="flex flex-col gap-3">
        <!-- Passkey: best UX, shown first when browser supports it -->
        <va-button
          v-if="passkeySupported"
          preset="secondary"
          size="large"
          class="w-full border"
          style="border: 1px solid"
          @click="loginWithPasskey()"
        >
          <span class="flex items-center gap-2 justify-center w-full">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M17 1a5 5 0 1 0 0 10A5 5 0 0 0 17 1zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM1 23v-2a7 7 0 0 1 7-7h4.1A9.014 9.014 0 0 0 11 17H8a5 5 0 0 0-5 5v2H1zm19.5-9l-5 5-2.5-2.5-1.5 1.5 4 4 6.5-6.5-1.5-1.5z"
              />
            </svg>
            {{ $t('auth.sign_in_with', { provider: 'Passkey' }) }}
          </span>
        </va-button>

        <!-- Social IDPs -->
        <va-button
          preset="secondary"
          size="large"
          class="w-full border"
          style="border: 1px solid"
          @click="login('google')"
        >
          <span class="flex items-center gap-2 justify-center w-full">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            {{ $t('auth.sign_in_with', { provider: 'Google' }) }}
          </span>
        </va-button>

        <va-button
          preset="secondary"
          size="large"
          class="w-full border"
          style="border: 1px solid"
          @click="login('github')"
        >
          <span class="flex items-center gap-2 justify-center w-full">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
              />
            </svg>
            {{ $t('auth.sign_in_with', { provider: 'GitHub' }) }}
          </span>
        </va-button>

        <!-- Email fallback: de-emphasised, goes to KC's standard login form -->
        <div class="flex items-center gap-2 mt-1">
          <va-divider class="flex-1" />
          <span class="text-sm" style="color: var(--va-secondary)">{{ $t('auth.or') }}</span>
          <va-divider class="flex-1" />
        </div>

        <va-button preset="secondary" size="large" class="w-full" style="border: 1px solid" @click="login()">
          {{ $t('auth.sign_in_with', { provider: $t('auth.email') }) }}
        </va-button>
      </div>
    </template>

    <!-- Classic email/password form (self-hosted) -->
    <template v-else>
      <VaForm id="login-form" ref="form" name="login" autocomplete="on" @submit.prevent="onsubmit">
        <template v-if="loginError">
          <va-alert color="danger" outline class="mb-4">
            {{ $t('auth.errors.credentials') }} ({{ loginError }})
          </va-alert>
        </template>
        <template v-if="tokenExpired">
          <va-alert color="warning" outline class="mb-4">{{ $t('auth.errors.expired_session') }}</va-alert>
        </template>

        <VaInput
          id="email-input"
          v-model="email"
          name="email"
          autocomplete="username webauthn"
          class="mb-4"
          type="email"
          :label="$t('auth.email')"
          :rules="[(v) => !!v || t('auth.errors.email'), (v) => /.+@.+\..+/.test(v) || t('auth.errors.email_valid')]"
          aria-label="Email"
          placeholder="john@example.com"
        >
          <template #appendInner>
            <VaIcon name="mail_outline" color="secondary" />
          </template>
        </VaInput>

        <VaInput
          id="password-input"
          v-model="password"
          name="password"
          autocomplete="current-password"
          class="mb-4"
          type="password"
          :label="$t('auth.password')"
          :rules="[(value) => (value && value.length >= 4) || t('auth.errors.password')]"
          aria-label="Password"
          placeholder="******"
        >
          <template #appendInner>
            <VaIcon name="lock_outline" color="secondary" />
          </template>
        </VaInput>

        <div class="auth-layout__options flex items-center justify-between">
          <va-checkbox v-model="keepLoggedIn" class="mb-0" :label="$t('auth.keep_logged_in')" />
          <router-link class="ml-1 va-link text-right" :to="{ name: 'recover-password' }">{{
            $t('auth.recover_password')
          }}</router-link>
        </div>

        <div class="flex justify-center mt-4">
          <va-button type="submit" class="my-0 flexStatic" style="width: 100%">{{ $t('auth.login') }}</va-button>
        </div>
      </VaForm>
    </template>
  </va-inner-loading>
</template>

<script setup lang="ts">
  import PostgSail from '../../../services/api-client'
  import { computed, ref } from 'vue'
  import { useRouter, useRoute } from 'vue-router'
  import { useI18n } from 'vue-i18n'
  import { useGlobalStore } from '../../../stores/global-store'
  import { useForm } from 'vuestic-ui'
  import { initiateLogin, initiatePasskeyLogin, isKeycloakEnabled } from '../../../services/keycloak'
  import { passkeySupported } from '../../../services/passkey'

  localStorage.removeItem('settings')

  const kcEnabled = isKeycloakEnabled()
  const GlobalStore = useGlobalStore()
  const { t } = useI18n()
  const { validate } = useForm('form')
  const router = useRouter()
  const route = useRoute()

  const isBusy = ref(false)
  const tokenExpired = route.query.is401
  const next_route = ref((route.query.next as string) || (route.params.next as string) || null)

  // Classic form state
  const email = ref(GlobalStore.settings?.email || '')
  const password = ref('')
  const keepLoggedIn = ref(false)
  const emailErrors = ref<string[]>([])
  const passwordErrors = ref<string[]>([])
  const loginError = ref<any>(null)
  const formReady = computed(() => emailErrors.value.length === 0 && passwordErrors.value.length === 0)

  // Keycloak login (always "keep logged in" — KC manages refresh tokens)
  async function login(idpHint?: string) {
    isBusy.value = true
    await initiateLogin({ nextPath: next_route.value ?? undefined, idpHint })
    // page navigates away; isBusy stays true during redirect
  }

  async function loginWithPasskey() {
    isBusy.value = true
    await initiatePasskeyLogin({ nextPath: next_route.value ?? undefined })
  }

  // Classic email/password login
  async function onsubmit() {
    emailErrors.value = email.value ? [] : [t('auth.errors.email')]
    passwordErrors.value = password.value ? [] : [t('auth.errors.password')]
    if (!validate() || !formReady.value) return
    if (email.value.indexOf('+') > -1 && !email.value.indexOf('openplotter.cloud')) {
      emailErrors.value = ['invalid email format']
      loginError.value = 'invalid email format'
      return
    }

    loginError.value = null
    isBusy.value = true
    try {
      const api = new PostgSail()
      const response = await api.login({ email: email.value, pass: password.value })
      if (response.token) {
        api.setBearerAuth(GlobalStore.login(response.token, keepLoggedIn.value))
        await GlobalStore.fetchSettings(true)
        if (next_route.value) {
          router.push({ path: next_route.value })
          return
        }
        router.push({ name: GlobalStore.preferredHomepage })
      } else {
        throw { response }
      }
    } catch (error) {
      loginError.value = error
    } finally {
      isBusy.value = false
    }
  }
</script>
