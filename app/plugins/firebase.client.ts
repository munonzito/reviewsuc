import { initializeApp, type FirebaseOptions } from "firebase/app"
import { getAuth } from "firebase/auth"
import type { ReviewsUCUser } from '~/types/user'

// Global flag to ensure we only initialize once
let firebaseInitialized = false
let firebaseInitPromise: Promise<void> | null = null

export default defineNuxtPlugin(async (nuxtApp) => {
  const config = useRuntimeConfig()
  const firebaseUser = useUser()
  const authInitialized = useAuthInitialized()

  // If already initialized, just return the auth instance
  if (firebaseInitialized) {
    console.log('Firebase plugin: already initialized, skipping')
    return {
      provide: {
        auth: getAuth()
      }
    }
  }

  // If initialization is in progress, wait for it
  if (firebaseInitPromise) {
    console.log('Firebase plugin: initialization in progress, waiting...')
    await firebaseInitPromise
    return {
      provide: {
        auth: getAuth()
      }
    }
  }

  console.log('Firebase plugin: starting initialization')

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

  // Wait for Firebase Auth to finish initializing AND set the initial user state
  firebaseInitPromise = new Promise<void>((resolve) => {
    // Timeout after 5 seconds to prevent infinite waiting
    const timeout = setTimeout(() => {
      if (!firebaseInitialized) {
        console.warn('Firebase Auth initialization timeout - proceeding anyway')
        firebaseInitialized = true
        authInitialized.value = true
        resolve()
      }
    }, 5000)

    auth.onAuthStateChanged(async (user) => {
      console.log('Firebase Auth state changed:', user ? `logged in (${user.email})` : 'logged out')
      
      if (user) {
        // Exchange ID token for session cookie on backend
        try {
          const idToken = await user.getIdToken()
          await $fetch('/api/auth/sessionLogin', {
            method: 'POST',
            body: { idToken }
          })
          console.log('Session cookie created successfully')
        } catch (e) {
          console.error('Error creating session cookie:', e)
        }

        const appUser: ReviewsUCUser = {
          uid: user.uid,
          email: user.email ?? undefined,
        }
        firebaseUser.value = appUser
        console.log('User state set:', appUser.email)

        // Fetch user's favorites after successful login
        try {
          const { fetchFavorites } = useFavorites()
          await fetchFavorites()
          console.log('Favorites loaded successfully')
        } catch (e) {
          console.error('Error loading favorites:', e)
        }
      } else {
        // Only clear session cookie if Firebase has finished initializing
        if (firebaseInitialized) {
          try {
            await $fetch('/api/auth/sessionLogout', { method: 'POST' })
            console.log('Session cookie cleared')
          } catch (e) {
            console.error('Error clearing session cookie:', e)
          }
        }
        firebaseUser.value = null
        console.log('User state cleared')
      }

      // Mark as initialized after first auth state change
      if (!firebaseInitialized) {
        clearTimeout(timeout)
        firebaseInitialized = true
        authInitialized.value = true
        console.log('Firebase Auth initialized with user state:', firebaseUser.value ? 'logged in' : 'logged out')
        resolve()
      }
    })
  })

  // Wait for the initial auth state to be set before plugin completes
  await firebaseInitPromise

  return {
    provide: {
      auth
    }
  }
})
