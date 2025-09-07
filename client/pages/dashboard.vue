<template>
  <Header />
  <section class="py-8 px-4 max-w-6xl mx-auto space-y-6 pt-24">
    <h1 class="text-2xl font-bold">Instructor Dashboard</h1>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <UCard>
        <h3 class="font-semibold mb-2">Enrollment Calendar</h3>
        <UCalendar />
      </UCard>
      <UCard>
        <h3 class="font-semibold mb-2">Participation Stats</h3>
        <UBarChart :data="chartData"/>
      </UCard>
    </div>
  </section>

  <ScrollToTop />
</template>

<script setup>
import Header from '~/components/Header.vue'
import { ref } from 'vue'

const chartData = ref([
  { label: 'Jan', value: 20 },
  { label: 'Feb', value: 35 },
  { label: 'Mar', value: 50 },
  { label: 'Apr', value: 40 },
  { label: 'May', value: 60 },
  { label: 'Jun', value: 45 }
])
</script>
