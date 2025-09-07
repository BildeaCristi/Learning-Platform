<template>
  <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
    <div class="text-center max-w-2xl mx-auto">
      <h2 class="text-xl font-semibold mb-2">Subscribe to Our Newsletter</h2>
      <p class="text-gray-600 dark:text-gray-300 mb-4">
        Receive updates about new courses and special offers
      </p>
      <div class="flex max-w-md mx-auto">
        <UInput 
          v-model="email" 
          placeholder="Your email address" 
          class="rounded-r-none flex-grow"
          :ui="{ base: 'dark:bg-gray-700' }"
        />
        <UButton 
          color="primary" 
          class="rounded-l-none" 
          @click="subscribe"
        >
          Subscribe
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const emit = defineEmits(['subscribe'])
const email = ref('')

function subscribe() {
  if (!email.value) {
    emit('subscription-error', 'Please enter an email address')
    return
  }
  
  emit('subscribe', email.value)
  
  email.value = ''
}
</script> 
