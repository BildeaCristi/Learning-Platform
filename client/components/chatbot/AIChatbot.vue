<template>
  <div class="fixed bottom-4 right-4 z-50">
    <!-- Chat Toggle Button -->
    <UButton
      v-if="!isOpen"
      @click="toggleChat"
      color="primary"
      size="xl"
      icon="i-heroicons-chat-bubble-left-right"
      class="rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
      :class="{ 'animate-pulse': hasUnreadMessage }"
    >
      <span class="hidden sm:inline ml-2">AI Assistant</span>
    </UButton>

    <!-- Chat Window -->
    <div
      v-if="isOpen"
      class="bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 w-80 sm:w-96 h-96 flex flex-col"
    >
      <!-- Chat Header -->
      <div class="bg-primary-500 text-white p-4 rounded-t-lg flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <UIcon name="i-heroicons-sparkles" class="w-5 h-5" />
          </div>
          <div>
            <h3 class="font-semibold">AI Assistant</h3>
            <p class="text-xs text-primary-100">Here to help you learn!</p>
          </div>
        </div>
        <UButton
          @click="toggleChat"
          color="white"
          variant="ghost"
          size="sm"
          icon="i-heroicons-x-mark"
        />
      </div>

      <!-- Chat Messages -->
      <div
        ref="messagesContainer"
        class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900"
      >
        <!-- Welcome Message -->
        <div v-if="messages.length === 0" class="text-center py-8">
          <div class="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <UIcon name="i-heroicons-sparkles" class="w-8 h-8 text-primary-500" />
          </div>
          <h4 class="font-medium text-gray-900 dark:text-gray-100 mb-2">Welcome to AI Assistant!</h4>
          <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">
            I'm here to help you with courses, enrollment, and learning questions.
          </p>
          
          <!-- Suggestion Buttons -->
          <div v-if="suggestions && suggestions.length > 0" class="space-y-2">
            <p class="text-xs text-gray-500 dark:text-gray-400 mb-2">Try asking:</p>
            <div class="space-y-1">
              <button
                v-for="suggestion in suggestions.slice(0, 3)"
                :key="suggestion"
                @click="sendSuggestion(suggestion)"
                class="block w-full text-left text-xs bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-2 transition-colors"
              >
                {{ suggestion }}
              </button>
            </div>
          </div>
        </div>

        <!-- Chat Messages -->
        <div
          v-for="(message, index) in messages"
          :key="index"
          class="flex"
          :class="message.role === 'user' ? 'justify-end' : 'justify-start'"
        >
          <div
            class="max-w-xs lg:max-w-md px-4 py-2 rounded-lg"
            :class="
              message.role === 'user'
                ? 'bg-primary-500 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-600'
            "
          >
            <p class="text-sm">{{ message.content }}</p>
            <p class="text-xs mt-1 opacity-70">
              {{ formatTime(message.timestamp) }}
            </p>
          </div>
        </div>

        <!-- Typing Indicator -->
        <div v-if="isSending" class="flex justify-start">
          <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-2">
            <div class="flex space-x-1">
              <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
              <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Chat Input -->
      <div class="p-4 border-t border-gray-200 dark:border-gray-700">
        <form @submit.prevent="handleSendMessage" class="flex space-x-2">
          <UInput
            v-model="currentMessage"
            placeholder="Ask me anything..."
            :disabled="isSending"
            class="flex-1"
            size="sm"
          />
          <UButton
            type="submit"
            :disabled="!currentMessage.trim() || isSending"
            color="primary"
            size="sm"
            icon="i-heroicons-paper-airplane"
          />
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { useChatbot } from '~/composables/useChatbot'

const { messages, suggestions, sendMessage, isSending } = useChatbot()

const isOpen = ref(false)
const currentMessage = ref('')
const hasUnreadMessage = ref(false)
const messagesContainer = ref<HTMLElement>()

function toggleChat() {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    hasUnreadMessage.value = false
    nextTick(() => {
      scrollToBottom()
    })
  }
}

function handleSendMessage() {
  if (!currentMessage.value.trim() || isSending.value) return

  const messageToSend = currentMessage.value.trim()
  currentMessage.value = ''
  
  sendMessage(messageToSend)
  
  nextTick(() => {
    scrollToBottom()
  })
}

function sendSuggestion(suggestion: string) {
  currentMessage.value = suggestion
  handleSendMessage()
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

function formatTime(timestamp?: Date) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  })
}

watch(messages, () => {
  if (!isOpen.value && messages.value.length > 0) {
    const lastMessage = messages.value[messages.value.length - 1]
    if (lastMessage.role === 'assistant') {
      hasUnreadMessage.value = true
    }
  }
  
  nextTick(() => {
    scrollToBottom()
  })
}, { deep: true })
</script> 
