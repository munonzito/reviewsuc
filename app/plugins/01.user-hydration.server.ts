/**
 * Server-side plugin to hydrate user state from server middleware to client
 * This runs BEFORE firebase.client.ts (hence the 01. prefix)
 */
export default defineNuxtPlugin((nuxtApp) => {
  const user = useUser()
  const authInitialized = useAuthInitialized()
  
  // Get user from server context (set by server middleware/auth.ts)
  const event = useRequestEvent()
  const serverUser = event?.context.user || null
  
  console.log('Server hydration: setting user from session cookie:', serverUser?.email || 'none')
  
  // Set the user state from server context
  user.value = serverUser
  
  // Mark as initialized on server (client will wait for Firebase)
  authInitialized.value = true
})
