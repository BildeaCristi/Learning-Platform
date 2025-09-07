<template>
  <div 
    class="fixed bottom-6 right-6 z-50 scroll-top-button" 
    :class="{ 'visible': isVisible }"
  >
    <UButton 
      icon="i-heroicons-arrow-up" 
      color="primary" 
      variant="solid" 
      size="lg" 
      class="rounded-full h-12 w-12 shadow-lg transition-all duration-300 hover:scale-110"
      @click="scrollToTop" 
      aria-label="Scroll to top"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const isVisible = ref(false)
const scrollThreshold = 100

function checkScroll() {
  isVisible.value = window.scrollY > scrollThreshold
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

onMounted(() => {
  window.addEventListener('scroll', checkScroll)
  checkScroll() // Check initial scroll position
})

onUnmounted(() => {
  window.removeEventListener('scroll', checkScroll)
})
</script>

<style scoped>
.scroll-top-button {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.3s ease, transform 0.3s ease;
  pointer-events: none;
}

.scroll-top-button.visible {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}
</style> 
