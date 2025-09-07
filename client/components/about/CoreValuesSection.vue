<template>
  <div class="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-lg shadow-sm">
    <h2 class="text-2xl font-semibold mb-6 text-center">Our Core Values</h2>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div 
        class="flex flex-col items-center text-center p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
        @click="showValueDetails('innovation')"
      >
        <UIcon name="i-heroicons-light-bulb" class="h-16 w-16 text-primary-500 mb-4" />
        <h3 class="text-xl font-medium mb-2">Innovation</h3>
        <p class="text-gray-600 dark:text-gray-300">
          We embrace new ideas and technologies to continuously improve the learning experience and educational outcomes.
        </p>
        <UButton size="xs" class="mt-3" variant="link" color="primary">Learn More</UButton>
      </div>
      <div 
        class="flex flex-col items-center text-center p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
        @click="showValueDetails('inclusivity')"
      >
        <UIcon name="i-heroicons-user-group" class="h-16 w-16 text-primary-500 mb-4" />
        <h3 class="text-xl font-medium mb-2">Inclusivity</h3>
        <p class="text-gray-600 dark:text-gray-300">
          We believe in creating learning opportunities that are accessible to everyone, regardless of background or circumstance.
        </p>
        <UButton size="xs" class="mt-3" variant="link" color="primary">Learn More</UButton>
      </div>
      <div 
        class="flex flex-col items-center text-center p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
        @click="showValueDetails('excellence')"
      >
        <UIcon name="i-heroicons-star" class="h-16 w-16 text-primary-500 mb-4" />
        <h3 class="text-xl font-medium mb-2">Excellence</h3>
        <p class="text-gray-600 dark:text-gray-300">
          We are committed to the highest standards of quality in our courses, instructors, and learning materials.
        </p>
        <UButton size="xs" class="mt-3" variant="link" color="primary">Learn More</UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits(['showValueDetails'])

function showValueDetails(value: string) {
  emit('showValueDetails', value)
}
</script> 
