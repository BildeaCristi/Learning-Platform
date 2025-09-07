<template>
  <header
    :class="[
      'fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300',
      'bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800',
      { 'shadow-md bg-white/95 dark:bg-gray-900/95': isScrolled }
    ]"
  >

    <div class="max-w-7xl mx-auto w-full px-6 py-2 flex items-center justify-between">

      <!-- Logo -->
      <div class="flex-shrink-0">
        <NuxtLink
            to="/"
            class="flex items-center gap-2 text-primary-600 dark:text-primary-400 font-semibold"
        >
          <UIcon name="i-heroicons-academic-cap" class="h-6 w-6"/>
          <span class="hidden sm:inline">EduVenture</span>
        </NuxtLink>
      </div>

      <!-- Desktop Navigation -->
      <nav class="hidden md:flex items-center">
        <!-- links group -->
        <div class="flex items-center space-x-6">
          <NuxtLink
              v-for="item in filteredNavItems"
              :key="item.to"
              :to="item.to"
              class="px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
              active-class="text-primary-600 dark:text-primary-400 font-semibold"
          >
            {{ item.label }}
          </NuxtLink>
        </div>

        <div class="ml-8 flex items-center space-x-3">
          <!-- Language indicator - only show for non-logged in users -->
          <UTooltip v-if="hasLanguageConsent && !isAuthenticated" :text="languageTooltip">
            <span class="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 rounded">
              {{ getLanguageName(language) }}
            </span>
          </UTooltip>
          
          <!-- Cookie Settings Button -->
          <UTooltip text="Cookie Settings">
            <UButton
              color="gray"
              variant="ghost"
              icon="i-heroicons-cog-6-tooth"
              size="xs"
              class="mr-1"
              @click="openCookieSettings"
            />
          </UTooltip>
          
          <!-- Auth Buttons -->
          <template v-if="isAuthenticated">
            <UDropdown :items="userMenuItems">
              <UButton color="gray" variant="ghost" class="flex items-center gap-2">
                <div class="hidden sm:flex flex-col items-end">
                  <span class="text-sm font-medium">{{ user?.name }}</span>
                  <span class="text-xs text-gray-500 dark:text-gray-400 capitalize">{{ user?.role }}</span>
                </div>
                <div class="h-8 w-8 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <img v-if="user?.profileImage" :src="user.profileImage" alt="Profile" class="h-full w-full object-cover" />
                  <UIcon v-else name="i-heroicons-user-circle" class="h-5 w-5 text-gray-400 dark:text-gray-500" />
                </div>
              </UButton>
            </UDropdown>
          </template>
          <template v-else>
            <UButton to="/auth" color="primary" size="sm">
              Sign In
            </UButton>
          </template>

          <UTooltip text="Toggle theme">
            <UToggle
                v-model="isDark"
                size="sm"
                :ui="{
                active:   'bg-primary-500 dark:bg-primary-400',
                inactive: 'bg-gray-200 dark:bg-gray-700',
                thumb: {
                  base:     'absolute transition-all duration-200',
                  active:   'translate-x-[22px]',
                  inactive: 'translate-x-1',
                  inner:    'h-4 w-4 rounded-full bg-white shadow-sm flex items-center justify-center'
                }
              }"
            >
              <template #default="{ active }">
                <UIcon
                    :name="active ? 'i-heroicons-moon-16-solid' : 'i-heroicons-sun-16-solid'"
                    class="w-3 h-3 text-white"
                />
              </template>
            </UToggle>
          </UTooltip>
        </div>
      </nav>

      <!-- Mobile Menu Button + Toggle -->
      <div class="flex md:hidden items-center space-x-3">
        <UTooltip v-if="hasLanguageConsent && !isAuthenticated" :text="languageTooltip">
          <span class="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 rounded">
            {{ getLanguageName(language) }}
          </span>
        </UTooltip>
        
        <!-- Cookie Settings Button (Mobile) -->
        <UTooltip text="Cookie Settings">
          <UButton
            color="gray"
            variant="ghost"
            icon="i-heroicons-cog-6-tooth"
            size="xs"
            @click="openCookieSettings"
          />
        </UTooltip>
      
        <UTooltip text="Toggle theme">
          <UToggle v-model="isDark" size="xs"/>
        </UTooltip>

        <UButton
            color="gray"
            variant="ghost"
            icon="i-heroicons-bars-3"
            @click="isMenuOpen = !isMenuOpen"
            aria-label="Menu"
        />
      </div>
    </div>

    <!-- Mobile Navigation -->
    <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-4"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-4"
    >
      <div
          v-if="isMenuOpen"
          class="md:hidden w-full bg-white dark:bg-gray-900"
      >
        <div class="max-w-7xl mx-auto px-6 py-2">
          <div
              class="rounded-lg border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-lg overflow-hidden"
          >
            <div class="space-y-1 px-4 py-3">
              <NuxtLink
                  v-for="item in filteredNavItems"
                  :key="item.to"
                  :to="item.to"
                  class="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
                  active-class="text-primary-600 dark:text-primary-400 bg-gray-50 dark:bg-gray-800"
                  @click="isMenuOpen = false"
              >
                {{ item.label }}
              </NuxtLink>

              <!-- Auth Button - Mobile -->
              <template v-if="isAuthenticated">
                <div class="flex items-center gap-3 px-3 py-2">
                  <div class="h-8 w-8 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <img v-if="user?.profileImage" :src="user.profileImage" alt="Profile" class="h-full w-full object-cover" />
                    <UIcon v-else name="i-heroicons-user-circle" class="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  </div>
                  <div class="flex flex-col">
                    <div class="font-medium text-gray-600 dark:text-gray-300">
                      {{ user?.name }}
                    </div>
                    <div class="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      {{ user?.role }}
                    </div>
                  </div>
                </div>
                <UButton 
                  color="primary" 
                  size="sm" 
                  class="w-full mt-2" 
                  @click="handleLogout"
                >
                  Sign Out
                </UButton>
              </template>
              <template v-else>
                <UButton
                    to="/auth"
                    color="primary"
                    size="sm"
                    class="w-full mt-2"
                    @click="isMenuOpen = false"
                >
                  Sign In
                </UButton>
              </template>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>

<script setup lang="ts">
import {ref, computed, onMounted, onUnmounted} from 'vue'
import {useColorMode} from '#imports'
import {useRouter} from 'vue-router'
import {useUserLanguage} from '~/composables/useUserLanguage'
import {useAuth} from '~/composables/useAuth'
import { useCookieSettings } from '~/composables/useCookieSettings'
import { getLanguageName } from '~/utils/language'

const router = useRouter()
const colorMode = useColorMode()
const isDark = computed({
  get: () => colorMode.value === 'dark',
  set: v => (colorMode.preference = v ? 'dark' : 'light')
})

const isMenuOpen = ref(false)
const isScrolled = ref(false)
const { showCookieSettings, openCookieSettings } = useCookieSettings()

const { language } = useUserLanguage()
const { isAuthenticated, user, logout, checkAuth, initialized } = useAuth()

const publicNavItems = [
  {to: '/', label: 'Home'},
  {to: '/courses', label: 'Courses'},
  {to: '/about', label: 'About'},
  {to: '/contact', label: 'Contact'}
]

const authNavItems = computed(() => {
  const dashboardPath = user.value?.role === 'professor' 
    ? '/professor/dashboard' 
    : '/student/dashboard';
    
  return [
    {to: dashboardPath, label: 'Dashboard'}
  ];
})

const filteredNavItems = computed(() => {
  if (!isAuthenticated.value) {
    return publicNavItems
  }
  
  if (user.value?.role === 'professor') {
    const professorNavItems = publicNavItems.filter(item => 
      item.to === '/about' || item.to === '/contact'
    )
    return [...professorNavItems, ...authNavItems.value]
  }
  
  return [...publicNavItems, ...authNavItems.value]
})

const userMenuItems = computed(() => {
  const dashboardPath = user.value?.role === 'professor' 
    ? '/professor/dashboard' 
    : '/student/dashboard';
    
  return [
    [
      {
        label: user.value?.role === 'professor' ? 'Professor Dashboard' : 'Student Dashboard',
        icon: 'i-heroicons-home',
        to: dashboardPath
      },
      {
        label: 'Profile', 
        icon: 'i-heroicons-user',
        to: '/profile'
      }
    ],
    [
      {
        label: 'Sign Out',
        icon: 'i-heroicons-arrow-right-on-rectangle',
        click: handleLogout
      }
    ]
  ];
})

const handleScroll = () => {
  isScrolled.value = window.scrollY > 10
}

onMounted(() => {
  if (!initialized.value) {
    checkAuth()
  }
  
  window.addEventListener('scroll', handleScroll)
  handleScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const handleLogout = () => {
  logout()
  isMenuOpen.value = false
}

const hasLanguageConsent = computed(() => {
  const cookies = document.cookie.split(';')
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=')
    if (name === 'cookieConsent') {
      try {
        const consent = JSON.parse(value)
        return consent.language
      } catch (e) {
        return false
      }
    }
  }
  return false
})

const languageTooltip = computed(() => {
  const languageNames: Record<string, string> = {
    'en': 'English',
    'fr': 'French',
    'de': 'German',
    'es': 'Spanish',
    'ro': 'Romanian'
  }
  return `Language: ${languageNames[language.value] || language.value}`
})
</script>
