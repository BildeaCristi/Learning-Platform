import { ref } from 'vue'

const showCookieSettings = ref(false)

export function useCookieSettings() {
  const openCookieSettings = () => {
    showCookieSettings.value = true
  }

  const closeCookieSettings = () => {
    showCookieSettings.value = false
  }

  return {
    showCookieSettings,
    openCookieSettings,
    closeCookieSettings
  }
} 
