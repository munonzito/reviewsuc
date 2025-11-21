import { initializeApp, type FirebaseOptions } from "firebase/app"
import { getAuth } from "firebase/auth"
import type { ReviewsUCUser } from '~/types/user'

export default defineNuxtPlugin(async (nuxtApp) => {
  const config = useRuntimeConfig()
  const firebaseUser = useUser()

  const firebaseConfig = {
    apiKey: config.public.firebaseApiKey,
    authDomain: config.public.firebaseAuthDomain,
    projectId: config.public.firebaseProjectId,
    storageBucket: config.public.firebaseStorageBucket,
    messagingSenderId: config.public.firebaseMessagingSenderId,
    appId: config.public.firebaseAppId
  }

  const app = initializeApp(firebaseConfig as FirebaseOptions)
  const auth = getAuth(app)

  // Track if Firebase has finished initializing
  let isFirebaseInitialized = false

  // Wait for Firebase Auth to finish initializing
  auth.authStateReady().then(() => {
    console.log('🔥 Firebase Auth ready')
    isFirebaseInitialized = true
  })

  auth.onIdTokenChanged(async user => {
    if (user) {
      // Exchange ID token for session cookie on backend
      try {
        const idToken = await user.getIdToken()
        await $fetch('/api/auth/sessionLogin', {
          method: 'POST',
          body: { idToken }
        })
      } catch (e) {
        console.error('Error creating session cookie:', e)
      }

      const appUser: ReviewsUCUser = {
        uid: user.uid,
        email: user.email ?? undefined,
      }
      firebaseUser.value = appUser
    } else {
      // Only clear session cookie if Firebase has finished initializing
      if (isFirebaseInitialized) {
        try {
          await $fetch('/api/auth/sessionLogout', { method: 'POST' })
        } catch (e) {
          console.error('Error clearing session cookie:', e)
        }
      }
      firebaseUser.value = null
    }
  })

  return {
    provide: {
      auth
    }
  }
})
