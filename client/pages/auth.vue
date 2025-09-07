<template>
  <section class="min-h-screen flex justify-center items-center py-12 bg-gray-50 dark:bg-gray-900">
    <div class="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-lg">
      <!-- Logo and Title -->
      <div class="p-6 text-center">
        <div class="flex justify-center mb-2">
          <UIcon name="i-heroicons-academic-cap" class="h-10 w-10 text-primary-600 dark:text-primary-400" />
        </div>
        <h1 class="text-xl font-bold">EduVenture</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400">Online platform for your professional development</p>
      </div>

      <!-- Tabs -->
      <div class="border-b border-gray-200 dark:border-gray-700">
        <div class="flex">
          <button
            class="flex-1 py-3 px-4 text-center transition"
            :class="isLogin ? 'border-b-2 border-primary-500 font-medium text-primary-600 dark:text-primary-400' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'"
            @click="isLogin = true"
          >
            Login
          </button>
          <button
            class="flex-1 py-3 px-4 text-center transition"
            :class="!isLogin ? 'border-b-2 border-primary-500 font-medium text-primary-600 dark:text-primary-400' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'"
            @click="isLogin = false"
          >
            Register
          </button>
        </div>
      </div>

      <!-- Form Container -->
      <div class="p-6">
        <!-- Login Form -->
        <LoginForm v-if="isLogin" />
        
        <!-- Register Form -->
        <RegisterForm v-else />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import LoginForm from '~/components/auth/LoginForm.vue'
import RegisterForm from '~/components/auth/RegisterForm.vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '~/composables/useAuth'
import { useNotification } from '~/composables/useNotification'

const router = useRouter()
const route = useRoute()
const isLogin = ref(true)
const { isAuthenticated } = useAuth()
const { showInfo } = useNotification()

onMounted(() => {
  if (route.query.registered === 'true') {
    isLogin.value = true // Switch to login tab
    showInfo('Registration successful! Please log in with your credentials.')
  }
})

watch(() => isAuthenticated.value, (loggedIn) => {
  if (loggedIn) {
    router.push('/')
  }
}, { immediate: true })
</script>
