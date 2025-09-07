<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="opacity-0 translate-y-4"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 translate-y-4"
  >
    <div v-if="showConsent" class="fixed bottom-0 left-0 right-0 z-50 p-4 bg-gray-900 text-white shadow-lg">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between">
        <div class="flex-1 mb-4 sm:mb-0 sm:mr-4">
          <h3 class="text-lg font-medium mb-1">Cookie Consent</h3>
          <p class="text-sm text-gray-300">
            We use cookies to enhance your experience and to help us personalize content for you.
            We'd like to use your preferred language ({{ browserLanguage }}) and location to show relevant courses.
            <span class="block mt-1 text-xs text-gray-400">You can change your preferences anytime using the settings icon in the header.</span>
          </p>
        </div>
        <div class="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
          <UButton @click="acceptAll" color="white">Accept All</UButton>
          <UButton @click="acceptLanguageOnly" color="gray" variant="ghost">
            Language Only
          </UButton>
          <UButton @click="rejectAll" color="gray" variant="ghost">
            Reject All
          </UButton>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useUserLanguage } from '~/composables/useUserLanguage'

const showConsent = ref(false)
const { setLanguage, setConsent } = useUserLanguage()

// Get browser language for display
const browserLanguage = computed(() => {
  if (typeof navigator !== 'undefined' && navigator.language) {
    const langCode = navigator.language.split('-')[0].toLowerCase()
    const langNames: Record<string, string> = {
      'en': 'English',
      'fr': 'French',
      'de': 'German',
      'es': 'Spanish',
      'ro': 'Romanian'
    }
    return langNames[langCode] || navigator.language
  }
  return 'English'
})

// Check if consent has already been given
onMounted(() => {
  // Check if consent cookie exists
  const hasConsent = document.cookie
    .split(';')
    .some(cookie => cookie.trim().startsWith('cookieConsent='))
  
  showConsent.value = !hasConsent
})

function acceptAll() {
  // Accept both language and location
  setConsent(true, true)
  showConsent.value = false
  
  // Refresh the page to apply new settings
  window.location.reload()
}

function acceptLanguageOnly() {
  // Accept language only, not location
  setConsent(true, false)
  showConsent.value = false
  
  // Refresh the page to apply new settings
  window.location.reload()
}

function rejectAll() {
  // Don't accept either cookie type
  setConsent(false, false)
  showConsent.value = false
  
  // Refresh the page
  window.location.reload()
}
</script> 