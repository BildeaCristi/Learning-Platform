import { useAuth } from '~/composables/useAuth'

export default defineNuxtRouteMiddleware((to, from) => {
  if (process.server) return
  
  const { isAuthenticated, user, checkAuth, initialized } = useAuth()
  
  if (!initialized.value) {
    checkAuth()
  }
  
  if (!isAuthenticated.value) {
    console.log('Not authenticated, redirecting to auth page')
    return navigateTo('/auth')
  }
  
  if (user.value?.role !== 'professor') {
    console.log('Access denied: not a professor')
    return navigateTo('/')
  }
}) 
