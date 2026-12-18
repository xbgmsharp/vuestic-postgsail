import { startRegistration, startAuthentication, browserSupportsWebAuthn } from '@simplewebauthn/browser'
import ApiClient from './api-client'

const api = new ApiClient()

export const passkeySupported = browserSupportsWebAuthn()

/** Call after user is already logged in — links a passkey to their account */
export async function registerPasskey(): Promise<void> {
  // 1. Get challenge from your edge function / RPC
  const options = await api.webauthn_register_begin()

  // 2. Trigger browser biometric prompt
  const attResp = await startRegistration({ optionsJSON: options })

  // 3. Send attestation to server for verification + storage
  await api.webauthn_register_complete(attResp)
}

/** Called on login page — replaces password */
export async function authenticateWithPasskey(): Promise<string> {
  // 1. Get challenge (no email needed — discoverable credentials)
  const options = await api.webauthn_auth_begin()

  // 2. Browser prompts Face ID / Touch ID / PIN / security key
  const assertResp = await startAuthentication({ optionsJSON: options, useBrowserAutofill: true })

  // 3. Server verifies signature → returns JWT
  const { token } = await api.webauthn_auth_complete(assertResp)
  return token
}
