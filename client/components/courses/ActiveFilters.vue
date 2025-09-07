<template>
  <div v-if="filters.length > 0" class="bg-gray-900 text-white p-3 rounded-lg">
    <div class="flex flex-wrap items-center gap-2">
      <div class="font-medium mr-2">Active Filters:</div>
      <div 
        v-for="(filter, index) in filters" 
        :key="index"
        class="bg-gray-800 rounded-full px-3 py-1 text-sm"
      >
        <span>{{ filter.label }}: {{ filter.value }}</span>
      </div>
      <UButton 
        color="white" 
        variant="ghost" 
        size="xs" 
        class="ml-2"
        @click="clearAllFilters"
      >
        Clear All
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'

interface FilterItem {
  type: string;
  label: string;
  value: string;
  rawValue: string;
}

const props = defineProps({
  filters: {
    type: Array as () => FilterItem[],
    required: true
  }
})

const emit = defineEmits(['clear-all'])

function clearAllFilters() {
  emit('clear-all')
}
</script> 
