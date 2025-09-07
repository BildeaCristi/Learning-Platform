<template>
  <UModal v-model="isOpen" :ui="{ width: 'sm:max-w-lg' }">
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-medium">Cookie Settings</h3>
          <UButton color="gray" variant="ghost" icon="i-heroicons-x-mark" @click="isOpen = false" />
        </div>
      </template>

      <div class="space-y-4">
        <p class="text-sm text-gray-600 dark:text-gray-300">
          Manage your cookie preferences. These settings determine what information we can collect to
          personalize your experience.
        </p>

        <div class="space-y-3">
          <div class="flex items-start border-b pb-3">
            <UCheckbox v-model="preferences.language" name="language" id="language-pref" />
            <div class="ml-3">
              <label for="language-pref" class="font-medium block">Language Preferences</label>
              <span class="text-sm text-gray-500 dark:text-gray-400">
                Store your preferred language ({{ browserLanguage }}) to show relevant content.
              </span>
            </div>
          </div>

          <div class="flex items-start pt-1">
            <UCheckbox v-model="preferences.location" name="location" id="location-pref" />
            <div class="ml-3">
              <label for="location-pref" class="font-medium block">Location Services</label>
              <span class="text-sm text-gray-500 dark:text-gray-400">
                Use your location to show locally relevant content and courses.
              </span>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-between">
          <UButton color="gray" variant="ghost" @click="isOpen = false">
            Cancel
          </UButton>
          <UButton color="primary" @click="savePreferences">
            Save Preferences
          </UButton>
        </div>
      </template>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useUserLanguage } from '~/composables/useUserLanguage'

const isOpen = defineModel('modelValue', { type: Boolean, default: false })
const { setConsent } = useUserLanguage()

// Cookie preferences
const preferences = reactive({
  language: false,
  location: false
})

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

// Load current preferences when modal opens
onMounted(() => {
  loadCurrentPreferences()
})

// Load current preferences from cookie
function loadCurrentPreferences() {
  const cookies = document.cookie.split(';')
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=')
    if (name === 'cookieConsent') {
      try {
        const consent = JSON.parse(value)
        preferences.language = consent.language || false
        preferences.location = consent.location || false
        return
      } catch (e) {
        console.error('Error parsing consent cookie:', e)
      }
    }
  }
  
  // Default if no consent cookie found
  preferences.language = false
  preferences.location = false
}

// Save preferences
function savePreferences() {
  setConsent(preferences.language, preferences.location)
  isOpen.value = false
  
  // Refresh the page to apply new settings
  window.location.reload()
}
</script> 