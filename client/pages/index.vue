<template>
  <UContainer class="py-12 space-y-16 md:space-y-20 pt-24">
    <HeroSection @search="handleSearch" />
    <PopularCourses :limit="6" />
  </UContainer>
</template>

<script setup lang="ts">
import HeroSection from '~/components/home/HeroSection.vue'
import PopularCourses from '~/components/home/PopularCourses.vue'
import { handleSearch } from '~/utils/searchUtils'
</script>
