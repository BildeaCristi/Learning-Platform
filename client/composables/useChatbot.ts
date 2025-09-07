import { ref } from 'vue'
import { useMutation, useQuery } from '@tanstack/vue-query'
import { useNotification } from './useNotification'
import { sendChatMessage, getChatSuggestions } from '~/services/api'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

export function useChatbot() {
  const { showError, showApiErrors } = useNotification()
  const messages = ref<ChatMessage[]>([])

  const {
    data: suggestions,
    isLoading: isLoadingSuggestions
  } = useQuery({
    queryKey: ['chat-suggestions'],
    queryFn: async () => {
      const response = await getChatSuggestions()
      if (!response.isSuccess) {
        throw new Error(response.errors?.[0] || 'Failed to fetch suggestions')
      }
      return response.data?.suggestions || []
    },
    staleTime: 5 * 60 * 1000
  })

  const sendMessageMutation = useMutation({
    mutationFn: async (payload: { message: string; conversationHistory?: ChatMessage[] }) => {
      const response = await sendChatMessage(payload)
      return response
    },
    onSuccess: (data, variables) => {
      if (!data.isSuccess) {
        showApiErrors(data, 'Failed to send message')
        
        const errorMessage: ChatMessage = {
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again later.',
          timestamp: new Date()
        }
        messages.value.push(errorMessage)
        return
      }

      if (data.data) {
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: data.data.message,
          timestamp: new Date(data.data.timestamp)
        }
        messages.value.push(assistantMessage)
      }
    },
    onError: (error: any) => {
      showError(error?.message || 'Failed to send message')
      
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again later.',
        timestamp: new Date()
      }
      messages.value.push(errorMessage)
    }
  })

  const sendMessage = (message: string) => {
    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date()
    }
    
    messages.value.push(userMessage)
    
    sendMessageMutation.mutate({
      message,
      conversationHistory: messages.value.slice(-10)
    })
  }

  const clearMessages = () => {
    messages.value = []
  }

  return {
    messages,
    suggestions: suggestions || [],
    isLoadingSuggestions,
    sendMessage,
    clearMessages,
    isSending: sendMessageMutation.isPending
  }
} 
