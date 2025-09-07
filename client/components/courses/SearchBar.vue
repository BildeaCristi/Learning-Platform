<template>
  <div class="mb-6">
    <UInput 
      v-model="searchValue" 
      placeholder="Search courses by title, description, or domain..." 
      icon="i-heroicons-magnifying-glass"
      @keyup.enter="search"
      @input="onInput"
    >
      <template #trailing>
        <UButton 
          v-if="searchValue"
          icon="i-heroicons-x-mark" 
          color="gray" 
          variant="ghost" 
          @click="clearSearch"
        />
        <UButton 
          icon="i-heroicons-arrow-right" 
          color="primary" 
          variant="ghost" 
          @click="search"
        />
      </template>
    </UInput>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'

const props = defineProps({
  initialValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['search'])

const searchValue = ref(props.initialValue)

function search() {
  emit('search', searchValue.value)
}

let searchTimeout: NodeJS.Timeout | null = null

function onInput() {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
  
  searchTimeout = setTimeout(() => {
    emit('search', searchValue.value)
  }, 300) // 300ms debounce
}

function clearSearch() {
  searchValue.value = ''
  emit('search', '')
}

watch(() => props.initialValue, (newValue) => {
  searchValue.value = newValue
})

onUnmounted(() => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
})
</script> 
