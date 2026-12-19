import { useGlobalStore } from '../stores/global-store'
import PostgSail from '../services/api-client'
import router from '../router'
import { isKeycloakEnabled, refreshKcToken } from '../services/keycloak'

export async function handleUnauthorized() {
  const globalStore = useGlobalStore()
  if (!globalStore.isLoggedIn) return

  // When KC is enabled, attempt a silent token refresh before logging out
  if (isKeycloakEnabled()) {
    try {
      const kcToken = await refreshKcToken()
      if (kcToken) {
        const api = new PostgSail()
        api.setBearerAuth(globalStore.login(kcToken, true))
        await api.oauth() // re-provision; 204, no return value
        return // refreshed — caller can retry the original request
      }
    } catch {
      // fall through to logout
    }
  }

  globalStore.logout()
  new PostgSail().setBearerAuth('')
  router.push({ name: 'login', query: { is401: 'true' } })
}
