import { ref, onMounted, watch, nextTick } from 'vue'
import type { AuthUser } from '~/types/models'
import { useUserLanguage } from './useUserLanguage'
import { api } from '~/services/api'

const globalAuthState = {
    isAuthenticated: ref(false),
    user: ref<AuthUser | null>(null),
    token: ref<string | null>(null),
    initialized: ref(false)
}

export function useAuth() {
    const isAuthenticated = globalAuthState.isAuthenticated
    const user = globalAuthState.user
    const token = globalAuthState.token
    const initialized = globalAuthState.initialized
    const { language, setLanguage } = useUserLanguage(user)

    const getCookie = (name: string): string | null => {
        if (!process.client) return null
        
        const cookies = document.cookie.split(';')
        for (const cookie of cookies) {
            const parts = cookie.trim().split('=')
            if (parts.length >= 2) {
                const cookieName = parts[0]
                const cookieValue = parts.slice(1).join('=')
                if (cookieName === name && cookieValue) {
                    try {
                        return decodeURIComponent(cookieValue)
                    } catch (e) {
                        return cookieValue
                    }
                }
            }
        }
        return null
    }

    const setCookie = (name: string, value: string, days = 7) => {
        if (process.client) {
            const expires = new Date();
            expires.setDate(expires.getDate() + days);
            
            let cookieValue = value;
            if (typeof value === 'object') {
                cookieValue = encodeURIComponent(JSON.stringify(value));
            }
            
            document.cookie = `${name}=${cookieValue}; path=/; expires=${expires.toUTCString()}; SameSite=Lax`;
        }
    }

    const deleteCookie = (name: string) => {
        if (process.client) {
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`
        }
    }

    const logout = () => {
        user.value = null
        token.value = null
        isAuthenticated.value = false
        
        deleteCookie('auth_token')
        deleteCookie('auth_user')
        deleteCookie('userLanguage')
        deleteCookie('userLocation')
        deleteCookie('cookieConsent')
        
        window.location.href = '/'
    }

    const fetchUserProfile = async () => {
        if (!isAuthenticated.value) return false
        
        try {
            const response = await api.getUserProfile()
            
            if (response.isSuccess && response.data) {
                user.value = {
                    ...user.value,
                    ...response.data
                }
                
                if (process.client) {
                    document.cookie = `auth_user=${encodeURIComponent(JSON.stringify(user.value))}; path=/; SameSite=Lax; max-age=604800` // 7 days
                }
                
                return true
            }
        } catch (error) {
            console.error('Error fetching user profile:', error)
        }
        
        return false
    }

    const checkAuth = () => {
        if (process.client) {
            const storedToken = getCookie('auth_token')
            const storedUser = getCookie('auth_user')
            
            console.log('Checking auth - Token:', !!storedToken, 'User:', !!storedUser)
            
            if (storedToken && storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser)
                    
                    token.value = storedToken
                    user.value = parsedUser
                    isAuthenticated.value = true
                    
                    if (parsedUser?.preferredLanguage) {
                        setLanguage(parsedUser.preferredLanguage)
                    }
                    
                    console.log('Auth restored:', parsedUser.name, parsedUser.role)
                    return true
                } catch (err) {
                    console.error('Error parsing stored user data:', err)
                    logout()
                }
            } else {
                token.value = null
                user.value = null
                isAuthenticated.value = false
            }
        }
        initialized.value = true
        return false
    }

    const initialize = () => {
        if (process.client && !initialized.value) {
            checkAuth()
        }
    }

    if (process.client && !initialized.value) {
        nextTick(() => {
            initialize()
        })
    }

    return {
        user,
        token,
        isAuthenticated,
        initialized,
        logout,
        checkAuth,
        fetchUserProfile,
        language,
        initialize
    }
} 
