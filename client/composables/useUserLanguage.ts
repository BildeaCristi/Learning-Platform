import { ref, onMounted, computed } from 'vue'
import type { ComputedRef, Ref } from 'vue'

interface UserLanguageReturn {
  language: Ref<string>;
  location: Ref<GeolocationCoordinates | null>;
  locationError: Ref<string | null>;
  setLanguage: (lang: string) => void;
  getLocation: () => void;
  setConsent: (allowLanguage: boolean, allowLocation: boolean) => void;
  getBrowserLanguage: () => string;
  getCurrentLanguage: () => string;
  getLanguageForConsentDisplay: () => string;
  userProfileLanguage: ComputedRef<string | null>;
  deleteLanguageCookie: () => void;
  initialize: () => void;
}

export function useUserLanguage(userRef?: Ref<any>): UserLanguageReturn {
  const language = ref('en')
  const location = ref<GeolocationCoordinates | null>(null)
  const locationError = ref<string | null>(null)
  const cookieConsent = ref({
    language: false,
    location: false
  })
  
  const userProfileLanguage = computed<string | null>(() => {
    return userRef?.value?.preferredLanguage || null
  })

  const getBrowserLanguage = (): string => {
    if (typeof navigator !== 'undefined' && navigator.language) {
      return navigator.language.split('-')[0].toLowerCase();
    }
    return 'en';
  }

  const setConsent = (allowLanguage: boolean, allowLocation: boolean): void => {
    cookieConsent.value = {
      language: allowLanguage,
      location: allowLocation
    }
    
    const expirationDate = new Date()
    expirationDate.setDate(expirationDate.getDate() + 1)
    document.cookie = `cookieConsent=${JSON.stringify({language: allowLanguage, location: allowLocation})}; expires=${expirationDate.toUTCString()}; path=/; SameSite=Lax`
    
    if (allowLanguage) {
      const languageToSave = userProfileLanguage.value || getBrowserLanguage()
      saveLanguagePreference(languageToSave)
    } else {
      deleteLanguageCookie()
      
      if (userProfileLanguage.value) {
        language.value = userProfileLanguage.value
      } else {
        language.value = getBrowserLanguage()
      }
    }
    
    if (allowLocation) {
      getLocation()
    } else {
      document.cookie = 'userLocation=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax'
    }
  }

  const checkConsent = (): {language: boolean, location: boolean} => {
    const cookies = document.cookie.split(';')
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split('=')
      if (name === 'cookieConsent') {
        try {
          const consent = JSON.parse(value)
          cookieConsent.value = {
            language: consent.language || false,
            location: consent.location || false
          }
          return cookieConsent.value
        } catch (e) {
          console.error('Error parsing consent cookie:', e)
        }
      }
    }
    return {language: false, location: false}
  }

  const saveLanguagePreference = (lang: string): void => {
    if (cookieConsent.value.language || process.client) {
      const expirationDate = new Date()
      expirationDate.setDate(expirationDate.getDate() + 1)
      document.cookie = `userLanguage=${lang}; expires=${expirationDate.toUTCString()}; path=/; SameSite=Lax`
    }
    
    language.value = lang
  }

  const deleteLanguageCookie = (): void => {
    document.cookie = 'userLanguage=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax'
  }

  const loadLanguagePreference = (): string | null => {
    const cookies = document.cookie.split(';')
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split('=')
      if (name === 'userLanguage') return value
    }
    
    return null
  }

  const getLocation = (): void => {
    if (!cookieConsent.value.location) {
      return
    }
    
    if (!navigator.geolocation) {
      locationError.value = 'Geolocation is not supported by your browser'
      return
    }
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        location.value = position.coords
        
        const locationData = {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          timestamp: new Date().toISOString()
        }
        
        if (cookieConsent.value.location) {
          const expirationDate = new Date()
          expirationDate.setDate(expirationDate.getDate() + 30)
          document.cookie = `userLocation=${JSON.stringify(locationData)}; expires=${expirationDate.toUTCString()}; path=/; SameSite=Lax`
        }
      },
      (error) => {
        let errorMessage = 'Unknown error'
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'User denied the request for Geolocation'
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable'
            break
          case error.TIMEOUT:
            errorMessage = 'The request to get user location timed out'
            break
        }
        locationError.value = errorMessage
      }
    )
  }

  const setLanguage = (lang: string): void => {
    saveLanguagePreference(lang)
  }

  const getCurrentLanguage = (): string => {
    if (userProfileLanguage.value) {
      return userProfileLanguage.value
    }
    
    const consent = checkConsent()
    if (consent.language) {
      const storedLang = loadLanguagePreference()
      if (storedLang) {
        return storedLang
      }
    }
    
    return getBrowserLanguage()
  }

  const getLanguageForConsentDisplay = (): string => {
    if (userProfileLanguage.value) {
      return userProfileLanguage.value
    }
    
    return getBrowserLanguage()
  }

  const initialize = () => {
    if (!process.client) return;
    
    const consent = checkConsent()
    
    if (consent.language) {
      const storedLang = loadLanguagePreference()
      if (storedLang) {
        language.value = storedLang
      } else if (userProfileLanguage.value) {
        saveLanguagePreference(userProfileLanguage.value)
      } else {
        const browserLang = getBrowserLanguage()
        saveLanguagePreference(browserLang)
      }
    } else if (userProfileLanguage.value) {
      language.value = userProfileLanguage.value
    } else {
      language.value = getBrowserLanguage()
    }
    
    if (consent.location) {
      getLocation()
    }
  }

  if (process.client) {
    initialize()
  }

  return {
    language,
    location,
    locationError,
    setLanguage,
    getLocation,
    setConsent,
    getBrowserLanguage,
    getCurrentLanguage,
    getLanguageForConsentDisplay,
    userProfileLanguage,
    deleteLanguageCookie,
    initialize
  }
} 
