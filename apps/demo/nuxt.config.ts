export default defineNuxtConfig({
  compatibilityDate: '2026-08-15',
  css: ['@douxcode/vue-spring-bottom-sheet/style.css', '~/assets/css/main.css'],
  // The DevTools launcher overlaps controls at the lowest snap point.
  devtools: { enabled: process.env.NUXT_DEVTOOLS === 'true' },
  typescript: {
    typeCheck: true,
  },
})
