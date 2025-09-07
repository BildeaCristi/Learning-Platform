<template>
  <UContainer class="py-8 md:py-24">
    <div class="space-y-8">
      <!-- Page Header -->
      <div>
        <h1 class="text-2xl md:text-3xl font-bold">Student Dashboard</h1>
        <p class="text-gray-600 dark:text-gray-300 mt-1">
          Track your enrolled courses and learning progress
        </p>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <UCard class="bg-primary-50 dark:bg-primary-950 border-primary-200 dark:border-primary-800">
          <div class="flex items-center gap-4">
            <div class="p-2 bg-primary-100 dark:bg-primary-900 rounded-full">
              <UIcon name="i-heroicons-academic-cap" class="w-6 h-6 text-primary-500" />
            </div>
            <div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Enrolled Courses</div>
              <div class="text-2xl font-bold">{{ enrolledCourses.length }}</div>
            </div>
          </div>
        </UCard>

        <UCard class="bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800">
          <div class="flex items-center gap-4">
            <div class="p-2 bg-emerald-100 dark:bg-emerald-900 rounded-full">
              <UIcon name="i-heroicons-check-badge" class="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Completed Sessions</div>
              <div class="text-2xl font-bold">{{ completedSessions }}</div>
            </div>
          </div>
        </UCard>

        <UCard class="bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800">
          <div class="flex items-center gap-4">
            <div class="p-2 bg-amber-100 dark:bg-amber-900 rounded-full">
              <UIcon name="i-heroicons-currency-dollar" class="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <div class="text-sm text-gray-600 dark:text-gray-400">Total Investment</div>
              <div class="text-2xl font-bold">{{ totalCost }} RON</div>
            </div>
          </div>
        </UCard>
      </div>

      <!-- Upcoming Sessions -->
      <UCard>
        <template #header>
          <div class="flex justify-between items-center">
            <h2 class="font-semibold text-lg">Upcoming Sessions</h2>
            <UBadge color="primary">Next 7 days</UBadge>
          </div>
        </template>
        
        <div v-if="isLoadingUpcomingSessions" class="py-8 flex justify-center">
          <UIcon name="i-heroicons-arrow-path" class="animate-spin h-8 w-8 text-primary-500" />
        </div>
        
        <div v-else-if="upcomingSessionsList.length === 0" class="py-8 text-center text-gray-500">
          No upcoming sessions in the next 7 days
        </div>
        
        <ul v-else class="divide-y divide-gray-100 dark:divide-gray-800">
          <li v-for="(session, index) in upcomingSessionsList" :key="index" class="py-4">
            <div class="flex items-start gap-4">
              <div class="p-2 bg-primary-100 dark:bg-primary-900 rounded-full">
                <UIcon name="i-heroicons-calendar" class="w-5 h-5 text-primary-500" />
              </div>
              <div class="flex-1">
                <h3 class="font-medium">{{ session.course.title }}</h3>
                <p class="text-sm text-gray-500">{{ formatDate(new Date(session.date)) }}</p>
                <p v-if="session.type === 'session'" class="text-xs text-gray-400">Session {{ session.sessionNumber }}</p>
                <p v-else-if="session.type === 'course_start'" class="text-xs text-green-600">Course Start</p>
              </div>
              <UBadge :color="session.course.language === 'en' ? 'blue' : session.course.language === 'ro' ? 'amber' : 'indigo'">
                {{ getLanguageName(session.course.language) }}
              </UBadge>
            </div>
          </li>
        </ul>
      </UCard>

      <!-- Enrolled Courses -->
      <div>
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-xl font-semibold">My Courses</h2>
          <div class="flex items-center gap-2">
            <UButton
              color="primary"
              icon="i-heroicons-plus"
              to="/student/enroll"
            >
              Enroll in Course
            </UButton>
            <UInput
              v-model="searchQuery"
              placeholder="Search courses..."
              icon="i-heroicons-magnifying-glass"
              class="w-64"
              @update:model-value="filterCourses"
            />
          </div>
        </div>

        <!-- Loading state -->
        <div v-if="isLoadingEnrollments" class="py-12 flex justify-center">
          <UIcon name="i-heroicons-arrow-path" class="animate-spin h-8 w-8 text-primary-500" />
        </div>

        <!-- No courses state -->
        <UCard v-else-if="filteredCourses.length === 0" class="text-center py-8">
          <div class="flex flex-col items-center">
            <UIcon name="i-heroicons-academic-cap" class="h-16 w-16 text-gray-300 mb-4" />
            <h3 class="text-lg font-medium text-gray-900 dark:text-white">No enrolled courses</h3>
            <p class="text-gray-500 dark:text-gray-400 max-w-sm mt-2">
              {{ searchQuery ? 'No courses match your search query.' : 'Explore our catalog and enroll in your first course!' }}
            </p>
            <UButton
              v-if="!searchQuery"
              color="primary"
              class="mt-4"
              to="/courses"
            >
              Browse Courses
            </UButton>
            <UButton
              v-else
              color="gray"
              class="mt-4"
              @click="searchQuery = ''"
            >
              Clear Search
            </UButton>
          </div>
        </UCard>

        <!-- Course grid -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <UCard
            v-for="course in filteredCourses"
            :key="course._id"
            class="flex flex-col h-full"
          >
            <div class="flex-1">
              <div class="relative h-40 mb-4 rounded-t-md overflow-hidden">
                <img
                  :src="course.image || '/images/course-placeholder.jpg'"
                  alt="Course cover"
                  class="w-full h-full object-cover"
                >
                <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/60 to-transparent"></div>
                <div class="absolute bottom-0 left-0 p-4">
                  <h3 class="text-white font-bold text-lg">{{ course.title }}</h3>
                </div>
              </div>
              
              <div class="mb-4">
                <div class="flex justify-between mb-2">
                  <UBadge color="primary">{{ course.domain }}</UBadge>
                  <UBadge color="gray">{{ getLanguageName(course.language) }}</UBadge>
                </div>
                <p class="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{{ course.description }}</p>
              </div>
              
              <div class="grid grid-cols-2 gap-2 text-sm mb-4">
                <div class="flex items-center gap-1">
                  <UIcon name="i-heroicons-calendar" class="text-primary-500 w-4 h-4" />
                  <span>{{ formatDateShort(course.startDate) }}</span>
                </div>
                <div class="flex items-center gap-1">
                  <UIcon name="i-heroicons-clock" class="text-primary-500 w-4 h-4" />
                  <span>{{ course.sessions }} sessions</span>
                </div>
              </div>
            </div>
            
            <!-- Progress bar -->
            <div class="mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
              <div class="flex justify-between items-center text-sm mb-2">
                <span>Progress</span>
                <span>{{ courseProgress(course) }}%</span>
              </div>
              <UProgress
                :value="courseProgress(course)"
                :color="courseProgress(course) < 30 ? 'red' : courseProgress(course) < 70 ? 'amber' : 'green'"
              />
              <div class="flex justify-end mt-4">
                <UButton
                  color="primary"
                  variant="soft"
                  size="sm"
                  :to="`/courses/${course._id}`"
                >
                  Course Details
                </UButton>
              </div>
            </div>
          </UCard>
        </div>
        
        <!-- Pagination -->
        <div v-if="totalPages > 1" class="mt-8 flex justify-center">
          <UPagination
            v-model="currentPage"
            :page-count="totalPages"
            :total="enrolledCourses.length"
            @update:model-value="handlePageChange"
          />
        </div>
      </div>
    </div>
  </UContainer>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['student']
});

import { ref, computed, onMounted, watch } from 'vue'
import { format, parseISO } from 'date-fns'
import { useAuth } from '~/composables/useAuth'
import { useEnrollments } from '~/composables/useEnrollments'
import { getLanguageName } from '~/utils/language'
import type { Course } from '~/types/models'

const { user, checkAuth } = useAuth()
const { enrollments, isLoadingEnrollments, upcomingSessions, isLoadingUpcomingSessions } = useEnrollments()

const enrolledCourses = ref<Course[]>([])
const filteredCourses = ref<Course[]>([])
const searchQuery = ref('')
const totalCost = ref(0)

const currentPage = ref(1)
const itemsPerPage = ref(6)
const totalPages = computed(() => Math.ceil(filteredCourses.value.length / itemsPerPage.value) || 1)

const studentProgress = ref<Record<string, number>>({})

const uniqueLanguages = computed(() => {
  const languages = new Set<string>()
  if (enrolledCourses.value && enrolledCourses.value.length > 0) {
    enrolledCourses.value.forEach((course: Course) => {
      if (course && course.language) {
        languages.add(course.language)
      }
    })
  }
  return Array.from(languages)
})

const completedSessions = computed(() => {
  if (!studentProgress.value) return 0;
  return Object.values(studentProgress.value).reduce((total: number, progress: number) => total + progress, 0)
})

const upcomingSessionsList = computed(() => {
  if (!upcomingSessions.value) return []
  return upcomingSessions.value || []
})

onMounted(async () => {
  checkAuth()
})

watch(enrollments, (newEnrollments) => {
  if (newEnrollments) {
    enrolledCourses.value = newEnrollments.enrolledCourses || []
    filteredCourses.value = [...enrolledCourses.value]
    totalCost.value = newEnrollments.totalCost || 0
    
    if (newEnrollments.progress) {
      studentProgress.value = newEnrollments.progress
    } else {
      enrolledCourses.value.forEach((course: Course) => {
        if (course && course._id) {
          studentProgress.value[course._id] = 0
        }
      })
    }
  }
}, { immediate: true })

function filterCourses() {
  if (!searchQuery.value.trim()) {
    filteredCourses.value = [...enrolledCourses.value]
    return
  }
  
  const query = searchQuery.value.toLowerCase().trim()
  filteredCourses.value = enrolledCourses.value.filter(course => 
    course.title.toLowerCase().includes(query) ||
    course.description.toLowerCase().includes(query) ||
    course.domain.toLowerCase().includes(query)
  )
}

function handlePageChange(page: number) {
  currentPage.value = page
}

function formatDate(date: Date) {
  return format(date, 'EEEE, MMMM d, yyyy')
}

function formatDateShort(dateString: string | Date) {
  const date = typeof dateString === 'string' ? parseISO(dateString) : dateString
  return format(date, 'MMM d, yyyy')
}

function courseProgress(course: Course) {
  return studentProgress.value[course._id] || 0
}
</script> 
