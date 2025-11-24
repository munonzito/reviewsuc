// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  app: {
    head: {
      title: 'Reviews UC: Reseñas de Cursos de Ingeniería UC',
      titleTemplate: '%s | Reviews UC',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Plataforma de reseñas de cursos de Ingeniería UC. Lee experiencias de estudiantes y toma decisiones informadas sobre tus cursos.' },
        { name: 'author', content: 'Reviews UC' },
        { name: 'robots', content: 'index, follow' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    }
  },

  runtimeConfig: {
    // Server-side only (Firebase Admin)
    googleServiceAccountProjectId: process.env.GOOGLE_SERVICE_ACCOUNT_PROJECT_ID,
    googleServiceAccountPrivateKey: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
    googleServiceAccountClientEmail: process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL,
    
    // Azure Anthropic (Claude) Configuration
    azureAnthropicApiKey: process.env.AZURE_ANTHROPIC_API_KEY,
    azureAnthropicEndpoint: process.env.AZURE_ANTHROPIC_ENDPOINT,
    azureAnthropicDeployment: process.env.AZURE_ANTHROPIC_DEPLOYMENT,
    azureAnthropicApiVersion: process.env.AZURE_ANTHROPIC_API_VERSION,

    // Public (Firebase Client)
    public: {
      firebaseApiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY,
      firebaseAuthDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      firebaseProjectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID,
      firebaseStorageBucket: process.env.NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      firebaseMessagingSenderId: process.env.NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      firebaseAppId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID,
      appUrl: process.env.NUXT_PUBLIC_APP_URL || 'http://localhost:3000'
    }
  },

  modules: ['@nuxtjs/tailwindcss'],

  vite: {
    optimizeDeps: {
      noDiscovery: true,
      include: []
    }
  }
})
