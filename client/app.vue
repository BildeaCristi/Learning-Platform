<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <CookieConsent />
    <NuxtSnackbar/>
  </UApp>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import CookieConsent from '~/components/common/CookieConsent.vue'
import { useAuth } from '~/composables/useAuth'

const { checkAuth } = useAuth()

onMounted(() => {
  checkAuth()
})
</script>

<style>
:root {
  --font-sans: 'Inter';
}
</style>
