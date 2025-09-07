<template>
  <div>
    <label class="block mb-2 font-medium">{{ label }}</label>
    <USelect
      v-model="selectedValue"
      :options="options"
      :placeholder="placeholder"
      :clearable="clearable"
      @update:model-value="updateValue"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps({
  label: {
    type: String,
    required: true
  },
  options: {
    type: Array,
    required: true
  },
  placeholder: {
    type: String,
    default: 'Select an option'
  },
  initialValue: {
    type: String,
    default: ''
  },
  clearable: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:value'])

const selectedValue = ref(props.initialValue)

function updateValue() {
  emit('update:value', selectedValue.value)
}

watch(() => props.initialValue, (newValue) => {
  selectedValue.value = newValue
})
</script> 
