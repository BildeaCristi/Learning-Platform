import type { AuthUser, LoginResponse, RegisterResponse, VentureResponse } from '~/types/models'
import { useNotification } from './useNotification'
import { useRouter } from 'vue-router'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { useNuxtApp } from '#app'
import { useAuth } from './useAuth'
import { loginUser, registerUser, changePassword } from '~/services/api'

const getApiUrl = () => {
  try {
    const config = useRuntimeConfig()
    return config.public.apiUrl || 'http://localhost:8111/api'
  } catch (error) {
    console.error('Error accessing runtime config:', error)
    return 'http://localhost:8111/api'
  }
}

const createHeaders = (token?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  return headers
}

const setAuthData = (accessToken: string, user: AuthUser) => {
  if (process.client) {
    const expires = new Date()
    expires.setDate(expires.getDate() + 7) // 7 days
    
    document.cookie = `auth_token=${accessToken}; path=/; expires=${expires.toUTCString()}; SameSite=Lax`;
    document.cookie = `auth_user=${encodeURIComponent(JSON.stringify(user))}; path=/; expires=${expires.toUTCString()}; SameSite=Lax`;
    
    console.log('Auth data stored in cookies');
  }
}

const setCookie = (name: string, value: string, days: number = 7) => {
  if (process.client) {
    const expirationDate = new Date()
    expirationDate.setDate(expirationDate.getDate() + days)
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expirationDate.toUTCString()}; path=/; SameSite=Lax`
  }
}

export function useLoginMutation() {
  const { $client } = useNuxtApp()
  const { showError, showApiErrors, showSuccess } = useNotification()
  const auth = useAuth()
  const router = useRouter()

  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const response = await loginUser(credentials)
      return response
    },
    onSuccess: (data) => {
      if (!data.isSuccess) {
        showApiErrors(data, 'Login failed')
        return
      }

      if (!data.data) {
        showError('Login failed - no data received')
        return
      }

      const { accessToken, user } = data.data
      setAuthData(accessToken, user)
      
      auth.checkAuth()
      
      showSuccess(`Welcome back, ${user.name}!`)
      
      router.push('/')
    },
    onError: (error: any) => {
      console.error('Login error:', error)
      showError(error?.message || 'Failed to login. Please try again.')
    }
  })
}

export function useRegisterMutation() {
  const { $client } = useNuxtApp()
  const { showError, showApiErrors, showSuccess } = useNotification()
  const auth = useAuth()
  const router = useRouter()

  return useMutation({
    mutationFn: async (userData: {
      name: string;
      email: string;
      password: string;
      role: 'student' | 'professor';
      preferredLanguage?: string;
      profileImage?: string;
    }) => {
      const response = await registerUser(userData)
      return { response, userData }
    },
    onSuccess: async ({ response, userData }) => {
      if (!response.isSuccess) {
        showApiErrors(response, 'Registration failed')
        return
      }

      if (!response.data) {
        showError('Registration failed - no data received')
        return
      }

      showSuccess(`Registration successful! Welcome, ${response.data.user.name}! Logging you in...`)
      
      try {
        const loginResponse = await loginUser({
          email: userData.email,
          password: userData.password
        })
        
        if (loginResponse.isSuccess && loginResponse.data) {
          const { accessToken, user } = loginResponse.data
          setAuthData(accessToken, user)
          
          auth.checkAuth()
          
          showSuccess(`Welcome to EduVenture, ${user.name}!`)
          
          router.push('/')
        } else {
          showApiErrors(loginResponse, 'Auto-login failed')
          router.push('/auth?registered=true')
        }
        
      } catch (error) {
        console.error('Auto-login failed:', error)
        showError('Registration successful, but auto-login failed. Please log in manually.')
        router.push('/auth?registered=true')
      }
    },
    onError: (error: any) => {
      console.error('Registration error:', error)
      showError(error?.message || 'Failed to register. Please try again.')
    }
  })
}

export function useChangePasswordMutation() {
  const { showError, showApiErrors, showSuccess } = useNotification()

  return useMutation({
    mutationFn: async (credentials: { 
      currentPassword: string; 
      newPassword: string;
    }) => {
      const response = await changePassword(credentials)
      return response
    },
    onSuccess: (data) => {
      if (!data.isSuccess) {
        showApiErrors(data, 'Password change failed')
        return
      }

      showSuccess('Password changed successfully')
    },
    onError: (error: any) => {
      showError(error?.message || 'Failed to change password')
    }
  })
} 
