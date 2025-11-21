export default defineNuxtRouteMiddleware((to, from) => {
  const user = useUser()

  // Public routes that don't require authentication
  const publicRoutes = ['/', '/acceder']
  
  if (!publicRoutes.includes(to.path) && !user.value) {
    return navigateTo('/acceder')
  }
  
  // If authenticated user tries to access login page, redirect to courses
  if (to.path === '/acceder' && user.value) {
    return navigateTo('/cursos')
  }
})
