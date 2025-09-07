<template>
  <div class="space-y-3">
    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
      Price Range (RON)
      <span v-if="isTyping" class="text-xs text-gray-400 ml-1">(typing...)</span>
    </label>
    
    <div class="grid grid-cols-2 gap-2">
      <UInput
        v-model="minPriceInput"
        type="number"
        placeholder="Min price"
        :min="0"
        :step="1"
        size="sm"
        @input="debouncedUpdateRange"
        @blur="updateRange"
      />
      <UInput
        v-model="maxPriceInput"
        type="number"
        placeholder="Max price"
        :min="0"
        :step="1"
        size="sm"
        @input="debouncedUpdateRange"
        @blur="updateRange"
      />
    </div>
    
    <!-- Validation message -->
    <div v-if="validationError" class="text-red-500 text-xs">
      {{ validationError }}
    </div>
    
    <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400">
      <span>{{ minPriceInput || 0 }} RON</span>
      <span>{{ maxPriceInput || '∞' }} RON</span>
    </div>
    
    <UButton
      v-if="minPriceInput || maxPriceInput"
      color="gray"
      variant="ghost"
      size="xs"
      icon="i-heroicons-x-mark"
      @click="clearRange"
    >
      Clear
    </UButton>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'

const props = defineProps({
  initialMinPrice: {
    type: Number,
    default: 0
  },
  initialMaxPrice: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['update:price-range', 'clear'])

const minPriceInput = ref(props.initialMinPrice || '')
const maxPriceInput = ref(props.initialMaxPrice || '')

let debounceTimer: NodeJS.Timeout | null = null
const isTyping = ref(false)

watch(() => props.initialMinPrice, (newVal) => {
  minPriceInput.value = newVal || ''
})

watch(() => props.initialMaxPrice, (newVal) => {
  maxPriceInput.value = newVal || ''
})

const validationError = computed(() => {
  const minPrice = minPriceInput.value ? Number(minPriceInput.value) : 0
  const maxPrice = maxPriceInput.value ? Number(maxPriceInput.value) : 0
  
  if (minPrice < 0) {
    return 'Minimum price cannot be negative'
  }
  
  if (maxPrice < 0) {
    return 'Maximum price cannot be negative'
  }
  
  if (minPrice > 0 && maxPrice > 0 && maxPrice < minPrice) {
    return 'Maximum price must be greater than minimum price'
  }
  
  return ''
})

function debouncedUpdateRange() {
  isTyping.value = true
  
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  
  debounceTimer = setTimeout(() => {
    isTyping.value = false
    updateRange()
  }, 500) // 500ms delay
}

function updateRange() {
  isTyping.value = false
  
  const minPrice = minPriceInput.value ? Number(minPriceInput.value) : 0
  const maxPrice = maxPriceInput.value ? Number(maxPriceInput.value) : 0
  
  if (minPrice < 0 || maxPrice < 0) {
    return
  }
  
  if (minPrice > 0 && maxPrice > 0 && maxPrice < minPrice) {
    return
  }
  
  emit('update:price-range', { minPrice, maxPrice })
}

function clearRange() {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  isTyping.value = false
  
  minPriceInput.value = ''
  maxPriceInput.value = ''
  
  emit('update:price-range', { minPrice: 0, maxPrice: 0 })
  emit('clear')
}
</script> 
