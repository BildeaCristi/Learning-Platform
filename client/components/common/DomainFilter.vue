<template>
  <div>
    <label class="block mb-1 text-sm">Domain</label>
    <USelect v-model="internal" class="w-full">
      <option value="">All Domains</option>
      <option v-for="d in domains" :key="d" :value="d">{{ d }}</option>
    </USelect>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: string
  domains: string[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void
}>()

const internal = computed<string>({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})
</script>
