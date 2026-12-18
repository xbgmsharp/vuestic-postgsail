const KC_URL = import.meta.env.VITE_KC_URL as string
const KC_REALM = import.meta.env.VITE_KC_REALM as string
const KC_CLIENT_ID = import.meta.env.VITE_KC_CLIENT_ID as string

const BASE = `${KC_URL}/realms/${KC_REALM}/protocol/openid-connect`

const VERIFIER_KEY = 'kc_pkce_verifier'
const STATE_KEY = 'kc_pkce_state'
const NEXT_KEY = 'kc_next_path'
const REFRESH_KEY = 'kc_refresh_token'

/** Thrown when the callback has no matching PKCE session (e.g. "Forgot password" email
 *  link opened in a new tab). The caller should restart login rather than show an error. */
export class StaleCallbackError extends Error {
  constructor() {
    super('No matching PKCE session — stale or cross-tab callback')
    this.name = 'StaleCallbackError'
  }
}

export const isKeycloakEnabled = (): boolean => !!(KC_URL && KC_REALM && KC_CLIENT_ID)

function base64UrlEncode(bytes: Uint8Array): string {
  let str = ''
  for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i])
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

function generateVerifier(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return base64UrlEncode(bytes)
}

async function generateChallenge(verifier: string): Promise<string> {
  const bytes = new TextEncoder().encode(verifier)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return base64UrlEncode(new Uint8Array(digest))
}

function callbackUri(): string {
  return `${window.location.origin}/auth/callback`
}

export interface LoginOptions {
  nextPath?: string
  /** Pass the alias of an external Identity Provider (e.g. 'google', 'github') to skip KC's login page. */
  idpHint?: string
  /** Application-Initiated Action (AIA) — e.g. 'webauthn-register-passwordless' to register a passkey. */
  action?: string
}

/** Redirect to Keycloak login. nextPath is restored after the callback. */
export async function initiateLogin(opts: LoginOptions = {}): Promise<void> {
  const verifier = generateVerifier()
  const challenge = await generateChallenge(verifier)
  const state = base64UrlEncode(crypto.getRandomValues(new Uint8Array(16)))

  sessionStorage.setItem(VERIFIER_KEY, verifier)
  sessionStorage.setItem(STATE_KEY, state)
  if (opts.nextPath) sessionStorage.setItem(NEXT_KEY, opts.nextPath)

  const params = new URLSearchParams({
    client_id: KC_CLIENT_ID,
    redirect_uri: callbackUri(),
    response_type: 'code',
    scope: 'openid profile email',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
  })
  if (opts.idpHint) params.set('kc_idp_hint', opts.idpHint)
  if (opts.action) params.set('kc_action', opts.action)

  window.location.href = `${BASE}/auth?${params}`
}

/** Redirect to Keycloak login with the passkey/WebAuthn authenticator.
 *  Keycloak's login page will offer the passkey option to users who have one registered.
 *  There is no OIDC parameter to bypass KC's UI and jump straight to passkey. */
export async function initiatePasskeyLogin(opts: LoginOptions = {}): Promise<void> {
  return initiateLogin(opts)
}

/** Redirect to Keycloak registration page. */
export async function initiateRegister(): Promise<void> {
  const verifier = generateVerifier()
  const challenge = await generateChallenge(verifier)
  const state = base64UrlEncode(crypto.getRandomValues(new Uint8Array(16)))

  sessionStorage.setItem(VERIFIER_KEY, verifier)
  sessionStorage.setItem(STATE_KEY, state)

  const params = new URLSearchParams({
    client_id: KC_CLIENT_ID,
    redirect_uri: callbackUri(),
    response_type: 'code',
    scope: 'openid profile email',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
  })

  window.location.href = `${BASE}/registrations?${params}`
}

export interface CallbackResult {
  accessToken: string
  nextPath: string | null
}

/** Exchange the authorization code returned by Keycloak for tokens. */
export async function handleCallback(code: string, state: string): Promise<CallbackResult> {
  const storedState = sessionStorage.getItem(STATE_KEY)
  const verifier = sessionStorage.getItem(VERIFIER_KEY)
  const nextPath = sessionStorage.getItem(NEXT_KEY)

  sessionStorage.removeItem(STATE_KEY)
  sessionStorage.removeItem(VERIFIER_KEY)
  sessionStorage.removeItem(NEXT_KEY)

  if (!verifier || state !== storedState) throw new StaleCallbackError()

  const res = await fetch(`${BASE}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: KC_CLIENT_ID,
      code,
      redirect_uri: callbackUri(),
      code_verifier: verifier,
    }),
  })

  if (!res.ok) throw new Error(`Token exchange failed: ${await res.text()}`)

  const tokens = await res.json()
  if (tokens.refresh_token) sessionStorage.setItem(REFRESH_KEY, tokens.refresh_token)

  return { accessToken: tokens.access_token as string, nextPath }
}

/** Silently refresh the Keycloak access token using the stored refresh token. */
export async function refreshKcToken(): Promise<string | null> {
  const refresh = sessionStorage.getItem(REFRESH_KEY)
  if (!refresh) return null

  const res = await fetch(`${BASE}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: KC_CLIENT_ID,
      refresh_token: refresh,
    }),
  })

  if (!res.ok) {
    sessionStorage.removeItem(REFRESH_KEY)
    return null
  }

  const tokens = await res.json()
  if (tokens.refresh_token) sessionStorage.setItem(REFRESH_KEY, tokens.refresh_token)
  return (tokens.access_token as string) ?? null
}

/** Returns the URL for a page in the Keycloak Account Console (open in a new tab).
 *  e.g. kcAccountUrl('signing-in'), kcAccountUrl('device-activity'), kcAccountUrl('linked-accounts') */
export function kcAccountUrl(page: string): string {
  return `${KC_URL}/realms/${KC_REALM}/account/account-security/${page}`
}

/** Redirect to Keycloak end-session endpoint (clears KC session too). */
export function initiateLogout(): void {
  sessionStorage.removeItem(REFRESH_KEY)
  const params = new URLSearchParams({
    client_id: KC_CLIENT_ID,
    post_logout_redirect_uri: `${window.location.origin}/login`,
  })
  window.location.href = `${BASE}/logout?${params}`
}
