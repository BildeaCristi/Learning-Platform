<template>
  <div>
    <label class="block mb-2 font-medium">Course Period</label>
    <div class="space-y-2">
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="text-xs text-gray-600 dark:text-gray-400">Start Date</label>
          <UInput
            v-model="startDate"
            type="date"
            placeholder="Start date"
            :min="minDate"
            @update:model-value="updateDates"
          />
        </div>
        <div>
          <label class="text-xs text-gray-600 dark:text-gray-400">End Date</label>
          <UInput
            v-model="endDate"
            type="date"
            placeholder="End date"
            :min="startDate || minDate"
            @update:model-value="updateDates"
          />
        </div>
      </div>
      <div v-if="validationError" class="text-red-500 text-xs">
        {{ validationError }}
      </div>
      <div v-if="startDate || endDate" class="flex justify-end">
        <UButton size="xs" @click="clearDates">Clear Dates</UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

const props = defineProps({
  initialStartDate: {
    type: String,
    default: ''
  },
  initialEndDate: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:dates', 'clear'])

const startDate = ref(props.initialStartDate)
const endDate = ref(props.initialEndDate)

const minDate = computed(() => {
  const pastDate = new Date()
  pastDate.setFullYear(pastDate.getFullYear() - 1) // Allow dates from 1 year ago
  return pastDate.toISOString().split('T')[0] // YYYY-MM-DD format
})

const validationError = computed(() => {
  if (!startDate.value && !endDate.value) return ''
  
  if (startDate.value && !endDate.value) {
    return 'Please select an end date'
  }
  
  if (!startDate.value && endDate.value) {
    return 'Please select a start date'
  }
  
  try {
    const start = new Date(startDate.value)
    const end = new Date(endDate.value)
    
    if (end < start) {
      return 'End date must be after start date'
    }
  } catch (error) {
    return 'Invalid date format'
  }
  
  return ''
})

function updateDates() {
  if (!validationError.value) {
    emit('update:dates', {
      startDate: startDate.value,
      endDate: endDate.value
    })
  }
}

function clearDates() {
  startDate.value = ''
  endDate.value = ''
  emit('clear')
}

watch(() => props.initialStartDate, (newValue) => {
  startDate.value = newValue
})

watch(() => props.initialEndDate, (newValue) => {
  endDate.value = newValue
})
</script> 
