<template>
  <div class="min-h-screen flex flex-col">
    <Header />
    <main class="flex-grow layout-main">
      <slot />
    </main>
    <Footer />
    <ScrollToTop />
    
    <!-- AI Chatbot - Only for students -->
    <AIChatbot v-if="user?.role === 'student'" />
  </div>
</template>

<script setup>
import Header from '~/components/common/Header.vue'
import Footer from '~/components/common/Footer.vue'
import ScrollToTop from '~/components/common/ScrollToTop.vue'
import AIChatbot from '~/components/chatbot/AIChatbot.vue'
import { useAuth } from '~/composables/useAuth'

const { user } = useAuth()
</script>
