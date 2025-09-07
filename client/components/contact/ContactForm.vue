<template>
  <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
    <h2 class="text-xl font-semibold mb-6">Send a Message</h2>
    
    <UForm @submit="sendMessage">
      <UFormGroup label="Name" class="mb-4">
        <UInput 
          v-model="form.name" 
          placeholder="Your name" 
          :ui="{ base: 'dark:bg-gray-700' }"
          required 
        />
      </UFormGroup>
      
      <UFormGroup label="Email" class="mb-4">
        <UInput 
          v-model="form.email" 
          type="email" 
          placeholder="email@example.com" 
          :ui="{ base: 'dark:bg-gray-700' }"
          required 
        />
      </UFormGroup>
      
      <UFormGroup label="Subject" class="mb-4">
        <UInput 
          v-model="form.subject" 
          placeholder="Message subject" 
          :ui="{ base: 'dark:bg-gray-700' }"
          required 
        />
      </UFormGroup>
      
      <UFormGroup label="Message" class="mb-6">
        <UTextarea 
          v-model="form.message" 
          placeholder="Your message" 
          rows="4" 
          :ui="{ base: 'dark:bg-gray-700' }"
          required
        />
      </UFormGroup>
      
      <UButton 
        type="submit" 
        block 
        color="primary"
        :loading="sending"
      >
        Send Message
      </UButton>
    </UForm>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const emit = defineEmits(['message-sent'])

const form = reactive({
  name: '', 
  email: '', 
  subject: '', 
  message: '' 
})
const sending = ref(false)

async function sendMessage() {
  sending.value = true
  
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  emit('message-sent')
  
  form.name = ''
  form.email = ''
  form.subject = ''
  form.message = ''
  
  sending.value = false
}
</script> 
