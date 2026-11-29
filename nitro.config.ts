import { defineConfig } from 'nitro'

export default defineConfig({
  serverDir: './server',
  compatibilityDate: '2026-11-29',

  // also exports the $DurableObject class from the worker entry
  preset: 'cloudflare_module',

  // WebSocket upgrades are routed to the $DurableObject
  features: { websocket: true },

  exportConditions: ['browser'],
  cloudflare: { deployConfig: true },
})
