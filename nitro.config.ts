import { defineConfig } from 'nitro'

export default defineConfig({
  serverDir: './server',
  compatibilityDate: '2026-11-29',

  // also exports the $DurableObject class from the worker entry
  preset: 'cloudflare_module',

  exportConditions: ['browser'],
  cloudflare: { deployConfig: true },
})
