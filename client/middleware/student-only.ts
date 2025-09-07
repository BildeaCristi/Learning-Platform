import { useAuth } from '~/composables/useAuth'

export default defineNuxtRouteMiddleware((to, from) => {
  if (process.server) return
  
  const { isAuthenticated, user, checkAuth } = useAuth()
  
  checkAuth()
  
  console.log('Student middleware - Auth state:', isAuthenticated.value, 'User role:', user.value?.role)
  
  if (!isAuthenticated.value) {
    console.log('Not authenticated, redirecting to login')
    return navigateTo('/auth')
  }
  
  if (user.value?.role !== 'student') {
    console.log('Not a student, redirecting to appropriate dashboard')
    return navigateTo(user.value?.role === 'professor' ? '/professor/dashboard' : '/')
  }
}) 
