<template>
  <section>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-semibold">
        {{ isLanguageFiltered ? `Available Courses (${currentLang.toUpperCase()})` : 'Available Courses' }}
      </h2>
      <div v-if="totalCourses > limit" class="text-sm text-gray-600 dark:text-gray-300">
        Showing {{ courses.length }} of {{ totalCourses }} available courses
      </div>
    </div>
    
    <div v-if="loading" class="py-4 flex justify-center">
      <UIcon name="i-heroicons-arrow-path" class="animate-spin h-8 w-8 text-primary-500" />
    </div>
    
    <div v-else-if="courses.length > 0">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <CourseCard
            v-for="course in courses"
            :key="course._id"
            :course="course"
        />
      </div>
      
      <!-- Pagination for home page -->
      <div v-if="totalPages > 1" class="mt-8 flex justify-center">
        <UPagination
          v-model="currentPage"
          :page-count="totalPages"
          :total="totalCourses"
          :ui="{
            wrapper: 'flex items-center gap-1',
            default: {
              padding: 'px-3 py-2',
              size: 'text-sm',
              font: 'font-medium leading-tight',
              rounded: 'rounded-md',
              color: 'text-gray-700 dark:text-gray-200',
              active: 'text-white bg-primary-500 hover:bg-primary-600 focus:bg-primary-600',
            }
          }"
          @update:model-value="changePage"
        />
      </div>
      
      <!-- View All Courses Button -->
      <div v-if="totalCourses > displayedCoursesCount" class="mt-6 text-center">
        <UButton
          to="/courses"
          color="primary"
          variant="outline"
          size="lg"
        >
          View All Courses ({{ totalCourses }} available)
        </UButton>
      </div>
    </div>
    
    <UAlert 
      v-else 
      icon="i-heroicons-exclamation-triangle" 
      color="yellow" 
      title="No available courses found"
      class="mt-6"
    >
      <p>{{ isLanguageFiltered ? `No courses available for enrollment in ${currentLang.toUpperCase()} yet.` : 'No courses are currently available for enrollment.' }}</p>
    </UAlert>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import CourseCard from '~/components/courses/CourseCard.vue'
import { api } from '~/services/api'
import { useUserLanguage } from '~/composables/useUserLanguage'
import type { Course } from '~/types/models'

const { getCurrentLanguage } = useUserLanguage()
const courses = ref<Course[]>([])
const loading = ref(true)
const totalCourses = ref(0)
const totalPages = ref(1)
const currentPage = ref(1)
const currentLang = ref('')

const props = defineProps({
  limit: {
    type: Number,
    default: 6
  }
})

const isLanguageFiltered = computed(() => {
  return currentLang.value && currentLang.value !== 'auto' && currentLang.value !== 'en'
})

const displayedCoursesCount = computed(() => {
  return Math.min(courses.value.length, props.limit)
})

async function loadCourses() {
  loading.value = true
  try {
    currentLang.value = getCurrentLanguage()
    
    const params: any = {
      limit: props.limit,
      page: currentPage.value,
      isActive: true, // Only show active courses on home page
      status: 'available' // Only show courses available for enrollment
    }
    
    if (currentLang.value && currentLang.value !== 'auto' && currentLang.value !== 'en') {
      params.language = currentLang.value
    }
    
    const response = await api.getCoursesApi(params)
    courses.value = response.courses || []
    totalCourses.value = response.total || 0
    totalPages.value = response.totalPages || 1
  } catch (error) {
    console.error('Failed to load popular courses:', error)
    courses.value = []
    totalCourses.value = 0
    totalPages.value = 1
  } finally {
    loading.value = false
  }
}

function changePage(page: number) {
  currentPage.value = page
  loadCourses()
}

onMounted(() => {
  loadCourses()
})
</script> 
