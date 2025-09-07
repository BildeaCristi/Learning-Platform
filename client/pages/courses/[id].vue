<template>
  <div class="bg-gray-900 dark:bg-gray-800 py-3 text-white">
    <UContainer>
      <div class="flex items-center space-x-3 text-sm">
        <NuxtLink to="/" class="text-gray-300 hover:text-primary-400">Home</NuxtLink>
        <UIcon name="i-heroicons-chevron-right" class="h-3 w-3 text-gray-500" />
        <NuxtLink to="/courses" class="text-gray-300 hover:text-primary-400">Courses</NuxtLink>
        <UIcon name="i-heroicons-chevron-right" class="h-3 w-3 text-gray-500" />
        <span class="text-white font-medium truncate max-w-[400px]">{{ course?.title || 'Course Details' }}</span>
      </div>
    </UContainer>
  </div>

  <UContainer class="py-8 md:py-12">
    <div v-if="loading" class="flex justify-center py-16">
      <UIcon name="i-heroicons-arrow-path" class="animate-spin h-8 w-8 text-primary-500" />
    </div>

    <template v-else-if="course">
      <!-- Header Section -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden mb-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="md:col-span-2 p-6 md:p-8">
            <h1 class="text-2xl md:text-3xl font-bold mb-3">{{ course.title }}</h1>
            
            <div class="flex items-center mb-6 text-sm space-x-4">
              <div class="flex items-center">
                <UIcon name="i-heroicons-academic-cap" class="mr-1 text-primary-500" />
                <span>{{ course.domain }}</span>
              </div>
              <div class="flex items-center">
                <UIcon name="i-heroicons-language" class="mr-1 text-primary-500" />
                <span>{{ languageName }}</span>
              </div>
            </div>
            
            <p class="text-gray-600 dark:text-gray-300 mb-6">
              {{ course.description }}
            </p>
            
            <div class="grid grid-cols-2 gap-4 mb-6">
              <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <div class="text-xs text-gray-500 dark:text-gray-400">Start Date</div>
                <div class="font-medium">{{ formatDate(course.startDate) }}</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <div class="text-xs text-gray-500 dark:text-gray-400">End Date</div>
                <div class="font-medium">{{ formatDate(course.endDate) }}</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <div class="text-xs text-gray-500 dark:text-gray-400">Sessions</div>
                <div class="font-medium">{{ course.sessions }} classes</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <div class="text-xs text-gray-500 dark:text-gray-400">Available Slots</div>
                <div class="font-medium">{{ course.availableSlots }} spots</div>
              </div>
            </div>
          </div>
          
          <div class="md:col-span-1">
            <div class="h-64 md:h-full">
              <img 
                :src="course.image || 'https://placehold.co/600x400/e2e8f0/64748b?text=Course+Image'" 
                :alt="course.title"
                class="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
      
      <!-- Enroll Section -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-8">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between">
          <div class="mb-4 md:mb-0">
            <div class="text-sm text-gray-500 dark:text-gray-400">Course Fee</div>
            <div class="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {{ course.cost }} {{ course.priceUnit || 'RON' }}
            </div>
          </div>
          
          <div class="space-y-4 md:space-y-0 md:space-x-4 flex flex-col md:flex-row">
            <UButton
              v-if="courseAvailability?.isAvailable"
              color="primary"
              size="lg"
              icon="i-heroicons-academic-cap"
              :loading="isEnrolling"
              @click="enrollInCourse"
            >
              Enroll Now
            </UButton>
            
            <UButton
              v-else-if="courseAvailability?.isAlreadyEnrolled"
              color="green"
              variant="soft"
              size="lg"
              icon="i-heroicons-check-badge"
              disabled
            >
              Already Enrolled
            </UButton>
            
            <UButton
              v-else
              color="gray"
              variant="soft"
              size="lg"
              icon="i-heroicons-exclamation-triangle"
              disabled
            >
              {{ courseAvailability?.reason || 'Not Available' }}
            </UButton>
            
            <UButton
              color="gray"
              variant="soft"
              size="lg"
              to="/contact"
            >
              Ask a Question
            </UButton>
          </div>
        </div>
      </div>
      
      <!-- Course Details Sections -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="md:col-span-2 space-y-8">
          <!-- Course Content Section -->
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h2 class="text-xl font-semibold mb-4">Course Content</h2>
            
            <CourseModules :modules="courseModules" />
          </div>
        </div>
        
        <!-- Sidebar -->
        <div class="md:col-span-1 space-y-6">
          <!-- Course Stats -->
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 class="font-medium mb-4">Course Stats</h3>
            <ul class="space-y-4">
              <li class="flex justify-between">
                <span class="text-gray-500">Total Students</span>
                <span class="font-medium">{{ course.studentsEnrolled?.length || 0 }}</span>
              </li>
              <li class="flex justify-between">
                <span class="text-gray-500">Course Duration</span>
                <span class="font-medium">{{ courseDurationInWeeks }} weeks</span>
              </li>
              <li class="flex justify-between">
                <span class="text-gray-500">Skill Level</span>
                <span class="font-medium">{{ skillLevel }}</span>
              </li>
              <li class="flex justify-between">
                <span class="text-gray-500">Language</span>
                <span class="font-medium">{{ languageName }}</span>
              </li>
            </ul>
          </div>
          
          <!-- Related Courses -->
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 class="font-medium mb-4">Related Courses</h3>
            <div class="space-y-4">
              <div v-for="relatedCourse in relatedCourses" :key="relatedCourse._id" class="flex gap-3">
                <div class="w-16 h-12 flex-shrink-0 rounded overflow-hidden">
                  <img 
                    :src="relatedCourse.image || 'https://placehold.co/600x400/e2e8f0/64748b?text=Course'" 
                    :alt="relatedCourse.title"
                    class="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <NuxtLink 
                    :to="`/courses/${relatedCourse._id}`" 
                    class="font-medium hover:text-primary-600 line-clamp-2 text-sm"
                  >
                    {{ relatedCourse.title }}
                  </NuxtLink>
                  <div class="text-xs text-gray-500 mt-1">
                    {{ relatedCourse.cost }} {{ relatedCourse.priceUnit || 'RON' }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <UAlert 
      v-else 
      title="Course not found" 
      color="red" 
      icon="i-heroicons-exclamation-triangle"
      class="my-8"
    >
      <p>Sorry, we couldn't find the course you're looking for.</p>
      <template #footer>
        <UButton
          color="red"
          variant="ghost"
          to="/courses"
        >
          Return to Courses
        </UButton>
      </template>
    </UAlert>
  </UContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { format, differenceInWeeks } from 'date-fns'
import CourseModules from '~/components/courses/CourseModules.vue'
import { getLanguageName } from '~/utils/language'
import { useEnrollments } from '~/composables/useEnrollments'
import { api } from '~/services/api'
import type { Course } from '~/types/models'

const route = useRoute()
const courseId = computed(() => route.params.id as string)
const course = ref<Course | null>(null)
const loading = ref(true)
const relatedCourses = ref<Course[]>([])
const courseAvailability = ref<any>(null)

// Use enrollment mutations
const { enroll, isEnrolling, checkAvailability } = useEnrollments()

// Format date for display
function formatDate(dateString: string) {
  return format(new Date(dateString), 'MMMM d, yyyy')
}

const courseDurationInWeeks = computed(() => {
  if (!course.value) return 0
  
  const startDate = new Date(course.value.startDate)
  const endDate = new Date(course.value.endDate)
  
  return Math.max(1, differenceInWeeks(endDate, startDate))
})

const languageName = computed(() => {
  if (!course.value) return ''
  return getLanguageName(course.value.language)
})

// Determine skill level based on course sessions
const skillLevel = computed(() => {
  if (!course.value) return 'Beginner'
  
  // Determine skill level based on sessions
  if (course.value.sessions < 10) return 'Beginner'
  if (course.value.sessions < 15) return 'Intermediate'
  return 'Advanced'
})

// Use actual course modules
const courseModules = computed(() => {
  if (!course.value) return []
  
  // Use actual modules if available
  if (Array.isArray(course.value.modules) && course.value.modules.length > 0) {
    return course.value.modules.filter(module => module && module.title)
  }
  
  return [] // Return empty array if no modules exist
})

// Enroll in course function
async function enrollInCourse() {
  if (!course.value || !courseAvailability.value?.isAvailable) return;
  
  try {
    // Use the mutation from useEnrollments
    await enroll(course.value._id);
    
    // Refresh course data to get updated available slots
    course.value = await api.getCourseByIdApi(courseId.value);
    
    // Refresh availability
    await loadCourseAvailability();
    
    // Redirect to dashboard after successful enrollment
    await navigateTo('/student/dashboard');
  } catch (error: any) {
    console.error('Enrollment error:', error);
  }
}

// Load course availability
async function loadCourseAvailability() {
  if (!course.value) return;
  
  try {
    const availability = await checkAvailability(course.value._id);
    if (availability) {
      courseAvailability.value = availability;
    }
  } catch (error) {
    console.error('Error loading course availability:', error);
  }
}

// Load data
onMounted(async () => {
  try {
    // Load specific course using the API
    course.value = await api.getCourseByIdApi(courseId.value)
    
    // Load related courses if course was found
    if (course.value) {
      relatedCourses.value = await api.getRelatedCoursesApi(course.value._id, 3)
      
      // Load course availability
      await loadCourseAvailability()
    }
  } catch (error) {
    console.error('Failed to load course:', error)
  } finally {
    loading.value = false
  }
})
</script> 