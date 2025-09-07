<template>
  <section class="text-center">
    <h1 class="text-4xl font-bold mb-4">Learn &amp; Grow with EduVenture</h1>
    <p class="mb-6">A modern e-learning platform with interactive courses.</p>
    
    <!-- Search Bar -->
    <div class="max-w-xl mx-auto mb-8">
      <UInput 
        v-model="searchQuery" 
        placeholder="Search for courses, topics, or technologies..." 
        icon="i-heroicons-magnifying-glass"
        @keyup.enter="performSearch"
      >
        <template #trailing>
          <UButton 
            icon="i-heroicons-arrow-right" 
            color="primary" 
            variant="ghost" 
            @click="performSearch"
          />
        </template>
      </UInput>
    </div>
    
    <div class="space-x-4">
      <UButton size="lg" color="primary" to="/courses">Get Started</UButton>
      <UButton size="lg" variant="outline" to="/about">Learn More</UButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const searchQuery = ref('')
const emit = defineEmits(['search'])

function performSearch() {
  if (!searchQuery.value.trim()) return
  emit('search', searchQuery.value)
}
</script> 
