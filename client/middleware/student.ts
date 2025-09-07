import { useAuth } from '~/composables/useAuth'

export default defineNuxtRouteMiddleware((to, from) => {
  if (process.server) return
  
  const { user, isAuthenticated } = useAuth()
  
  if (!isAuthenticated.value) {
    return navigateTo('/auth/login')
  }
  
  if (user.value?.role !== 'student') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Access denied. Students only.'
    })
  }
}) 
