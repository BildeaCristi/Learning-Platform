<template>
  <!-- Breadcrumb -->
  <div class="bg-gray-900 dark:bg-gray-800 py-3 text-white">
    <UContainer>
      <div class="flex items-center space-x-3 text-sm">
        <NuxtLink to="/professor/dashboard" class="text-gray-300 hover:text-primary-400">Dashboard</NuxtLink>
        <UIcon name="i-heroicons-chevron-right" class="h-3 w-3 text-gray-500" />
        <NuxtLink to="/professor/dashboard" class="text-gray-300 hover:text-primary-400">My Courses</NuxtLink>
        <UIcon name="i-heroicons-chevron-right" class="h-3 w-3 text-gray-500" />
        <NuxtLink :to="`/professor/courses/${courseId}`" class="text-gray-300 hover:text-primary-400">
          {{ course?.title || 'Course Management' }}
        </NuxtLink>
        <UIcon name="i-heroicons-chevron-right" class="h-3 w-3 text-gray-500" />
        <span class="text-white font-medium">Enrollment Analytics</span>
      </div>
    </UContainer>
  </div>

  <UContainer class="py-8 md:py-12">
    <!-- Loading state -->
    <div v-if="courseLoading" class="flex justify-center py-16">
      <div class="text-center">
        <UIcon name="i-heroicons-arrow-path" class="animate-spin h-12 w-12 text-primary-500 mx-auto mb-4" />
        <p class="text-gray-600 dark:text-gray-400">Loading course information...</p>
      </div>
    </div>

    <!-- Error state -->
    <div v-else-if="courseError" class="text-center py-16">
      <div class="w-24 h-24 mx-auto mb-6 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
        <UIcon name="i-heroicons-exclamation-triangle" class="h-12 w-12 text-red-600 dark:text-red-400" />
      </div>
      <h3 class="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Failed to load course</h3>
      <p class="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-6">{{ courseError }}</p>
      <UButton
        color="red"
        variant="soft"
        icon="i-heroicons-arrow-path"
        @click="refreshCourse"
      >
        Try Again
      </UButton>
    </div>

    <template v-else-if="course">
      <!-- Header Section -->
      <div class="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border border-primary-200 dark:border-primary-800 rounded-xl p-6 md:p-8 mb-8">
        <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div class="flex items-center space-x-4">
            <div class="w-16 h-16 bg-primary-100 dark:bg-primary-800 rounded-xl flex items-center justify-center">
              <UIcon name="i-heroicons-chart-bar-square" class="w-8 h-8 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h1 class="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">Enrollment Analytics</h1>
              <p class="text-gray-600 dark:text-gray-400 mt-2">
                {{ course.title }}
              </p>
              <div class="flex items-center mt-2 text-sm space-x-4">
                <div class="flex items-center">
                  <UIcon name="i-heroicons-academic-cap" class="mr-1 text-primary-500" />
                  <span>{{ course.domain }}</span>
                </div>
                <div class="flex items-center">
                  <UIcon name="i-heroicons-language" class="mr-1 text-primary-500" />
                  <span>{{ getLanguageName(course.language) }}</span>
                </div>
                <UBadge :color="course.isActive ? 'green' : 'red'">
                  {{ course.isActive ? 'Active' : 'Inactive' }}
                </UBadge>
              </div>
            </div>
          </div>
          
          <div class="flex flex-col sm:flex-row gap-3">
            <UButton
              color="gray"
              variant="soft"
              icon="i-heroicons-arrow-path"
              @click="refreshAllData"
              :loading="refreshMutation.isPending.value"
            >
              Refresh Data
            </UButton>
            <UButton
              color="primary"
              variant="soft"
              icon="i-heroicons-arrow-left"
              :to="`/professor/courses/${courseId}`"
            >
              Back to Course
            </UButton>
          </div>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-blue-600 dark:text-blue-400 font-medium">Total Enrollments</p>
              <p class="text-3xl font-bold text-blue-900 dark:text-blue-100 mt-1">
                {{ statisticsData?.totalEnrollments || 0 }}
              </p>
            </div>
            <div class="w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-user-group" class="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl p-6 border border-green-200 dark:border-green-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-green-600 dark:text-green-400 font-medium">Total Revenue</p>
              <p class="text-3xl font-bold text-green-900 dark:text-green-100 mt-1">
                {{ formatCurrency(statisticsData?.totalRevenue || 0) }}
              </p>
            </div>
            <div class="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-banknotes" class="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-purple-600 dark:text-purple-400 font-medium">Avg. per Month</p>
              <p class="text-3xl font-bold text-purple-900 dark:text-purple-100 mt-1">
                {{ (statisticsData?.averageEnrollmentsPerMonth || 0).toFixed(1) }}
              </p>
            </div>
            <div class="w-12 h-12 bg-purple-100 dark:bg-purple-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-chart-bar" class="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-amber-600 dark:text-amber-400 font-medium">Available Slots</p>
              <p class="text-3xl font-bold text-amber-900 dark:text-amber-100 mt-1">
                {{ course.availableSlots }}
              </p>
            </div>
            <div class="w-12 h-12 bg-amber-100 dark:bg-amber-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-users" class="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
        </div>
      </div>

      <!-- Analytics Content -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <!-- Enrollment Statistics Chart -->
        <div class="xl:col-span-2">
          <EnrollmentChart
            title="Monthly Enrollment Statistics"
            subtitle="Track enrollments and revenue over time"
            :data="statisticsData?.monthlyEnrollments || []"
            :loading="statisticsLoading"
            :error="statisticsError?.message"
            :is-refreshing="refreshMutation.isPending.value"
            @refresh="refreshStatistics"
          />
        </div>

        <!-- Enrollment Calendar -->
        <div class="xl:col-span-2">
          <EnrollmentCalendar
            :data="calendarData?.enrollmentDates || []"
            :loading="calendarLoading"
            :error="calendarError?.message"
            :is-refreshing="refreshMutation.isPending.value"
            @refresh="refreshCalendar"
          />
        </div>
      </div>

      <!-- Additional Insights -->
      <div v-if="statisticsData?.monthlyEnrollments?.length" class="mt-8">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div class="flex items-center space-x-3 mb-6">
            <div class="w-10 h-10 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-light-bulb" class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Insights</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">Key enrollment trends and patterns</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-4">
              <h4 class="font-medium text-gray-900 dark:text-gray-100">Peak Enrollment Period</h4>
              <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  {{ getPeakEnrollmentMonth() }}
                </p>
              </div>
            </div>

            <div class="space-y-4">
              <h4 class="font-medium text-gray-900 dark:text-gray-100">Revenue Trend</h4>
              <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  {{ getRevenueTrend() }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- No Data State -->
      <div v-else-if="!statisticsLoading && !statisticsError" class="mt-8">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
          <div class="w-24 h-24 mx-auto mb-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
            <UIcon name="i-heroicons-chart-bar" class="w-12 h-12 text-gray-400" />
          </div>
          <h3 class="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">No Enrollment Data</h3>
          <p class="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-6">
            This course doesn't have any enrollment data yet. Once students start enrolling, you'll see detailed analytics here.
          </p>
          <div class="flex flex-col sm:flex-row gap-3 justify-center">
            <UButton
              color="primary"
              variant="soft"
              icon="i-heroicons-share"
              @click="shareCourse"
            >
              Share Course
            </UButton>
            <UButton
              color="gray"
              variant="soft"
              icon="i-heroicons-arrow-left"
              :to="`/professor/courses/${courseId}`"
            >
              Back to Course
            </UButton>
          </div>
        </div>
      </div>
    </template>

    <!-- Course not found -->
    <div v-else class="text-center py-16">
      <div class="w-24 h-24 mx-auto mb-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
        <UIcon name="i-heroicons-exclamation-triangle" class="h-12 w-12 text-gray-400" />
      </div>
      <h3 class="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Course not found</h3>
      <p class="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-6">The course you're looking for doesn't exist or you don't have permission to view it.</p>
      <UButton
        color="primary"
        variant="soft"
        icon="i-heroicons-arrow-left"
        to="/professor/dashboard"
      >
        Back to Dashboard
      </UButton>
    </div>
  </UContainer>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useProfessorEnrollments } from '~/composables/useProfessorEnrollments'
import { getCourseById } from '~/services/api'
import { useNotification } from '~/composables/useNotification'
import EnrollmentChart from '~/components/common/EnrollmentChart.vue'
import EnrollmentCalendar from '~/components/common/EnrollmentCalendar.vue'

// Get course ID from route
const route = useRoute()
const courseId = computed(() => {
  const id = route.params.id as string
  console.log('Analytics page - Course ID:', id)
  return id
})

// Composables
const { useCourseStatistics, useCourseCalendar, useRefreshCourseData } = useProfessorEnrollments()
const { showSuccess } = useNotification()

// Language mapping function
const getLanguageName = (code: string) => {
  const languages: Record<string, string> = {
    'en': 'English',
    'ro': 'Română',
    'fr': 'Français',
    'de': 'Deutsch',
    'es': 'Español',
    'it': 'Italiano'
  }
  return languages[code] || code
}

// Fetch course data
const { 
  data: course, 
  isLoading: courseLoading, 
  error: courseError,
  refetch: refreshCourse 
} = useQuery({
  queryKey: ['course', courseId.value],
  queryFn: async () => {
    console.log('Fetching course data for ID:', courseId.value)
    const response = await getCourseById(courseId.value)
    console.log('Course data response:', response)
    if (!response.isSuccess) {
      throw new Error(response.errors?.[0] || 'Failed to fetch course')
    }
    return response.data
  },
  enabled: !!courseId.value
})

// Fetch enrollment statistics
const { 
  data: statisticsData, 
  isLoading: statisticsLoading, 
  error: statisticsError,
  refetch: refreshStatistics 
} = useCourseStatistics(courseId.value)

// Fetch enrollment calendar
const { 
  data: calendarData, 
  isLoading: calendarLoading, 
  error: calendarError,
  refetch: refreshCalendar 
} = useCourseCalendar(courseId.value)

// Add watchers to debug data loading
watch(course, (newCourse) => {
  console.log('Course data updated:', newCourse)
}, { immediate: true })

watch(statisticsData, (newStats) => {
  console.log('Statistics data updated:', newStats)
}, { immediate: true })

watch(calendarData, (newCalendar) => {
  console.log('Calendar data updated:', newCalendar)
}, { immediate: true })

// Refresh mutation
const refreshMutation = useRefreshCourseData()

// Refresh all data
const refreshAllData = async () => {
  await refreshMutation.mutateAsync(courseId.value)
}

// Format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency: 'RON'
  }).format(amount)
}

// Get peak enrollment month
const getPeakEnrollmentMonth = () => {
  if (!statisticsData.value?.monthlyEnrollments?.length) {
    return 'No enrollment data available'
  }

  const peak = statisticsData.value.monthlyEnrollments.reduce((max: any, current: any) => 
    current.count > max.count ? current : max
  )

  const [year, month] = peak.month.split('-')
  const date = new Date(parseInt(year), parseInt(month) - 1)
  const monthName = date.toLocaleDateString('ro-RO', { month: 'long', year: 'numeric' })

  return `${monthName} with ${peak.count} enrollment${peak.count > 1 ? 's' : ''}`
}

// Get revenue trend
const getRevenueTrend = () => {
  if (!statisticsData.value?.monthlyEnrollments?.length) {
    return 'No revenue data available'
  }

  const enrollments = statisticsData.value.monthlyEnrollments
  if (enrollments.length < 2) {
    return 'Need more data to determine trend'
  }

  const recent = enrollments[enrollments.length - 1]
  const previous = enrollments[enrollments.length - 2]
  
  const change = recent.revenue - previous.revenue
  const percentChange = previous.revenue > 0 ? (change / previous.revenue) * 100 : 0

  if (change > 0) {
    return `Revenue increased by ${formatCurrency(change)} (${percentChange.toFixed(1)}%) from last month`
  } else if (change < 0) {
    return `Revenue decreased by ${formatCurrency(Math.abs(change))} (${Math.abs(percentChange).toFixed(1)}%) from last month`
  } else {
    return 'Revenue remained stable from last month'
  }
}

// Share course function
const shareCourse = () => {
  const courseUrl = `${window.location.origin}/courses/${courseId.value}`
  navigator.clipboard.writeText(courseUrl)
  showSuccess('Course link copied to clipboard!')
}

// Set page meta
definePageMeta({
  layout: 'default',
  middleware: 'professor'
})

// Set page title
useHead({
  title: computed(() => course.value ? `Analytics - ${course.value.title}` : 'Course Analytics')
})
</script> 