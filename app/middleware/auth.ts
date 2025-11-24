import { watch } from 'vue'

export default defineNuxtRouteMiddleware(async (to, from) => {
  const user = useUser()
  const authInitialized = useAuthInitialized()

  // Public routes that don't require authentication
  const publicRoutes = ['/', '/acceder']

  // On server-side, we rely on the server middleware to set the user context
  if (process.server) {
    console.log('Auth middleware (server): checking auth for', to.path)
    // The user should already be set by server middleware from session cookie
    // If not set, user is not authenticated
    if (!publicRoutes.includes(to.path) && !user.value) {
      console.log('Auth middleware (server): no user, redirecting to /acceder')
      return navigateTo('/acceder')
    }
    if (to.path === '/acceder' && user.value) {
      console.log('Auth middleware (server): user logged in, redirecting to /cursos')
      return navigateTo('/cursos')
    }
    return
  }

  // Client-side: wait for Firebase initialization
  const waitForAuthInitialization = () => {
    if (authInitialized.value) {
      console.log('Auth middleware (client): already initialized')
      return Promise.resolve()
    }

    console.log('Auth middleware (client): waiting for Firebase initialization...')
    return new Promise<void>((resolve) => {
      // Timeout after 6 seconds (longer than Firebase plugin timeout)
      const timeout = setTimeout(() => {
        console.warn('Auth middleware (client): timeout waiting for Firebase initialization')
        stop()
        resolve()
      }, 6000)

      const stop = watch(authInitialized, (ready) => {
        if (ready) {
          console.log('Auth middleware (client): Firebase initialized!')
          clearTimeout(timeout)
          stop()
          resolve()
        }
      })
    })
  }

  await waitForAuthInitialization()
  
  console.log('Auth middleware (client) check:', {
    path: to.path,
    isPublic: publicRoutes.includes(to.path),
    hasUser: !!user.value,
    userEmail: user.value?.email
  })
  
  if (!publicRoutes.includes(to.path) && !user.value) {
    console.log('Auth middleware (client): redirecting to /acceder (no user)')
    return navigateTo('/acceder')
  }
  
  // If authenticated user tries to access login page, redirect to courses
  if (to.path === '/acceder' && user.value) {
    console.log('Auth middleware (client): redirecting to /cursos (user is logged in)')
    return navigateTo('/cursos')
  }
  
  console.log('Auth middleware (client): allowing navigation')
})
