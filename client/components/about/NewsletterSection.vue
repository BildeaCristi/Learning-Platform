<template>
  <div class="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-lg shadow-sm">
    <div class="text-center max-w-2xl mx-auto">
      <h2 class="text-xl font-semibold mb-2">Stay Updated with EduVenture</h2>
      <p class="text-gray-600 dark:text-gray-300 mb-6">
        Subscribe to our newsletter to receive the latest updates about new courses, educational resources, and special offers.
      </p>
      <div class="flex flex-col sm:flex-row max-w-md mx-auto">
        <UInput 
          v-model="email" 
          placeholder="Your email address" 
          class="rounded-r-none flex-grow"
          :ui="{ base: 'dark:bg-gray-700' }"
          :color="error ? 'red' : undefined"
          @input="error = ''"
        />
        <UButton 
          color="primary" 
          class="rounded-l-none sm:rounded-l-none" 
          @click="subscribe"
        >
          Subscribe
        </UButton>
      </div>
      <p v-if="error" class="text-red-500 text-sm mt-2">{{ error }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const email = ref('')
const error = ref('')
const emit = defineEmits(['subscribe'])

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function subscribe() {
  error.value = ''
  
  if (!email.value) {
    error.value = 'Please enter an email address'
    return
  }
  
  if (!validateEmail(email.value)) {
    error.value = 'Please enter a valid email address'
    return
  }
  
  emit('subscribe', email.value)
  
  email.value = ''
}
</script> 
