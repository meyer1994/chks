// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@vueuse/nuxt',
    '@nuxt/ui',
  ],

  devtools: {
    enabled: false,
    timeline: { enabled: true },
  },

  css: ['~/assets/css/main.css'],

  compatibilityDate: '2026-09-20',

  nitro: {
    // exports the $DurableObject class from the worker entry
    preset: 'cloudflare_durable',

    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
    },
  },

  vite: {
    optimizeDeps: {
      include: [
        '@trpc/client',
        '@trpc/client/links/loggerLink',
        'zod',
      ],
    },
  },

  typescript: {
    typeCheck: false,
    strict: true,
  },

  eslint: {
    checker: false,
    config: { stylistic: true },
  },
})
