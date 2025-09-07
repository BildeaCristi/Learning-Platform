<template>
  <UModal v-model="isOpen" prevent-close class="max-w-md">
    <div class="p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold">Cookie Settings</h3>
        <UButton
          icon="i-heroicons-x-mark"
          color="gray"
          variant="ghost"
          size="xs"
          class="-mr-2"
          @click="closeCookieSettings"
        />
      </div>
      
      <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Manage your cookie preferences. These settings determine what information we can collect to personalize your experience.
      </p>
      
      <div class="space-y-4">
        <div class="flex items-start">
          <UCheckbox v-model="allowLanguage" class="mt-0.5" name="allowLanguage" />
          <div class="ml-3">
            <span class="block font-medium">Language Preferences</span>
            <span class="text-sm text-gray-500 dark:text-gray-400">
              Store your preferred language 
              <template v-if="userProfileLanguage">
                ({{ getLanguageLabel(userProfileLanguage) }} - from your profile)
              </template>
              <template v-else>
                ({{ getLanguageLabel(getBrowserLanguage()) }} - from your browser)
              </template>
              to show relevant content.
            </span>
          </div>
        </div>
        
        <div class="flex items-start">
          <UCheckbox v-model="allowLocation" class="mt-0.5" name="allowLocation" />
          <div class="ml-3">
            <span class="block font-medium">Location Services</span>
            <span class="text-sm text-gray-500 dark:text-gray-400">
              Use your location to show locally relevant content and courses.
            </span>
          </div>
        </div>
      </div>
      
      <div class="flex justify-end space-x-2 mt-6">
        <UButton color="gray" variant="outline" @click="closeCookieSettings">
          Cancel
        </UButton>
        <UButton color="primary" @click="savePreferences">
          Save Preferences
        </UButton>
      </div>
    </div>
  </UModal>
  
  <!-- Auto-show on first visit -->
  <div v-if="showInitialConsent" class="fixed bottom-0 left-0 w-full bg-gray-800 text-white p-4 z-50">
    <div class="container mx-auto">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div class="flex-1">
          <h3 class="text-lg font-semibold mb-2">Cookie Preferences</h3>
          <p class="text-sm text-gray-300">
            We use cookies to enhance your experience. 
            <template v-if="userProfileLanguage">
              Your preferred language from your profile is <span class="font-semibold">{{ getLanguageLabel(userProfileLanguage) }}</span>.
            </template>
            <template v-else>
              We detected your browser language as <span class="font-semibold">{{ getLanguageLabel(getBrowserLanguage()) }}</span>.
            </template>
          </p>
        </div>
        <div class="flex gap-2">
          <UButton 
            color="white" 
            variant="outline" 
            size="sm" 
            @click="openCookieSettings"
          >
            Customize
          </UButton>
          <UButton 
            color="white" 
            variant="solid" 
            size="sm" 
            @click="acceptAll"
          >
            Accept All
          </UButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useUserLanguage } from '~/composables/useUserLanguage'
import { useAuth } from '~/composables/useAuth'
import { useCookieSettings } from '~/composables/useCookieSettings'

const showInitialConsent = ref(false)
const allowLanguage = ref(false)
const allowLocation = ref(false)
const hasExistingConsent = ref(false)

const { user, logout, isAuthenticated } = useAuth()
const { 
  setConsent, 
  userProfileLanguage, 
  getLanguageForConsentDisplay,
  deleteLanguageCookie,
  getBrowserLanguage
} = useUserLanguage(user)
const { showCookieSettings, openCookieSettings, closeCookieSettings } = useCookieSettings()

const isOpen = computed({
  get: () => showCookieSettings.value,
  set: (value) => { showCookieSettings.value = value }
})

const languageLabels: Record<string, string> = {
  'en': 'English',
  'ro': 'Romanian',
  'fr': 'French',
  'de': 'German',
  'es': 'Spanish'
}

const getLanguageLabel = (code: string | null): string => {
  if (!code) return 'Unknown'
  return languageLabels[code] || code
}

const savePreferences = () => {
  if (!allowLanguage.value) {
    deleteLanguageCookie()
  }
  
  setConsent(allowLanguage.value, allowLocation.value)
  showInitialConsent.value = false
  closeCookieSettings()
}

const acceptAll = () => {
  allowLanguage.value = true
  allowLocation.value = true
  savePreferences()
}

const rejectAll = () => {
  allowLanguage.value = false
  allowLocation.value = false
  savePreferences()
}

const checkCookieConsent = (): {exists: boolean, values: {language: boolean, location: boolean}} => {
  const cookies = document.cookie.split(';')
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=')
    if (name === 'cookieConsent') {
      try {
        const consent = JSON.parse(value)
        return {
          exists: true,
          values: {
            language: consent.language || false,
            location: consent.location || false
          }
        }
      } catch (e) {
        console.error('Error parsing consent cookie:', e)
      }
    }
  }
  return {exists: false, values: {language: false, location: false}}
}

watch(() => user.value, (newUser) => {
  if (newUser && newUser.preferredLanguage) {
    allowLanguage.value = true
    
    showInitialConsent.value = false
  }
}, { immediate: true })

watch(() => isAuthenticated.value, (newValue) => {
  if (newValue === true) {
    showInitialConsent.value = false
  }
}, { immediate: true })

onMounted(() => {
  const consentInfo = checkCookieConsent()
  hasExistingConsent.value = consentInfo.exists
  
  showInitialConsent.value = !consentInfo.exists && !isAuthenticated.value
  
  if (consentInfo.exists) {
    allowLanguage.value = consentInfo.values.language
    allowLocation.value = consentInfo.values.location
  } else {
    if (userProfileLanguage.value) {
      allowLanguage.value = true
    }
  }
})
</script> 
