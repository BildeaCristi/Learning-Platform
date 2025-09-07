<template>
  <!-- Breadcrumb -->
  <div class="bg-gray-900 dark:bg-gray-800 py-3 text-white">
    <UContainer>
      <div class="flex items-center space-x-3 text-sm">
        <NuxtLink to="/professor/dashboard" class="text-gray-300 hover:text-primary-400">Dashboard</NuxtLink>
        <UIcon name="i-heroicons-chevron-right" class="h-3 w-3 text-gray-500" />
        <span class="text-white font-medium">Analytics Overview</span>
      </div>
    </UContainer>
  </div>

  <UContainer class="py-8 md:py-12">
    <!-- Header Section -->
    <div class="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border border-primary-200 dark:border-primary-800 rounded-xl p-6 md:p-8 mb-8">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div class="flex items-center space-x-4">
          <div class="w-16 h-16 bg-primary-100 dark:bg-primary-800 rounded-xl flex items-center justify-center">
            <UIcon name="i-heroicons-chart-pie" class="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 class="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">Analytics Overview</h1>
            <p class="text-gray-600 dark:text-gray-400 mt-2">
              Comprehensive analytics for all your courses
            </p>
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
            to="/professor/dashboard"
          >
            Back to Dashboard
          </UButton>
        </div>
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="overviewLoading" class="flex justify-center py-16">
      <div class="text-center">
        <UIcon name="i-heroicons-arrow-path" class="animate-spin h-12 w-12 text-primary-500 mx-auto mb-4" />
        <p class="text-gray-600 dark:text-gray-400">Loading analytics overview...</p>
      </div>
    </div>

    <!-- Error state -->
    <div v-else-if="overviewError" class="text-center py-16">
      <div class="w-24 h-24 mx-auto mb-6 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
        <UIcon name="i-heroicons-exclamation-triangle" class="h-12 w-12 text-red-600 dark:text-red-400" />
      </div>
      <h3 class="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Failed to load analytics</h3>
             <p class="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-6">{{ overviewError?.message || 'An error occurred' }}</p>
      <UButton
        color="red"
        variant="soft"
        icon="i-heroicons-arrow-path"
        @click="refreshOverview"
      >
        Try Again
      </UButton>
    </div>

    <template v-else-if="overviewData">
      <!-- Quick Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-blue-600 dark:text-blue-400 font-medium">Total Courses</p>
              <p class="text-3xl font-bold text-blue-900 dark:text-blue-100 mt-1">
                {{ overviewData.totalCourses || 0 }}
              </p>
            </div>
            <div class="w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-academic-cap" class="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl p-6 border border-green-200 dark:border-green-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-green-600 dark:text-green-400 font-medium">Total Enrollments</p>
              <p class="text-3xl font-bold text-green-900 dark:text-green-100 mt-1">
                {{ overviewData.totalEnrollments || 0 }}
              </p>
            </div>
            <div class="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-user-group" class="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-purple-600 dark:text-purple-400 font-medium">Total Revenue</p>
              <p class="text-3xl font-bold text-purple-900 dark:text-purple-100 mt-1">
                {{ formatCurrency(overviewData.totalRevenue || 0) }}
              </p>
            </div>
            <div class="w-12 h-12 bg-purple-100 dark:bg-purple-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-banknotes" class="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-amber-600 dark:text-amber-400 font-medium">Recent Enrollments</p>
              <p class="text-3xl font-bold text-amber-900 dark:text-amber-100 mt-1">
                {{ overviewData.recentEnrollments?.length || 0 }}
              </p>
            </div>
            <div class="w-12 h-12 bg-amber-100 dark:bg-amber-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-clock" class="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
        </div>
      </div>

      <!-- Analytics Content -->
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <!-- Top Performing Courses -->
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div class="flex items-center space-x-3 mb-6">
            <div class="w-10 h-10 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-trophy" class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Top Performing Courses</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">Courses with highest enrollments and revenue</p>
            </div>
          </div>

          <div v-if="overviewData.topCourses?.length" class="space-y-4">
            <div
              v-for="(course, index) in overviewData.topCourses.slice(0, 5)"
              :key="course.courseId"
              class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
            >
              <div class="flex items-center space-x-3">
                <div class="w-8 h-8 bg-primary-100 dark:bg-primary-800 rounded-full flex items-center justify-center">
                  <span class="text-sm font-bold text-primary-600 dark:text-primary-400">{{ index + 1 }}</span>
                </div>
                <div>
                  <p class="font-medium text-gray-900 dark:text-gray-100">{{ course.title }}</p>
                  <p class="text-sm text-gray-600 dark:text-gray-400">
                    {{ course.enrollments }} enrollments • {{ formatCurrency(course.revenue) }}
                  </p>
                </div>
              </div>
              <UButton
                color="gray"
                variant="ghost"
                icon="i-heroicons-chart-bar"
                size="sm"
                :to="`/professor/courses/${course.courseId}/analytics`"
              >
                View
              </UButton>
            </div>
          </div>

          <div v-else class="text-center py-8">
            <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <UIcon name="i-heroicons-chart-bar" class="w-8 h-8 text-gray-400" />
            </div>
            <p class="text-gray-600 dark:text-gray-400">No course data available</p>
          </div>
        </div>

        <!-- Recent Enrollments -->
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div class="flex items-center space-x-3 mb-6">
            <div class="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-user-plus" class="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Enrollments</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">Latest student enrollments across all courses</p>
            </div>
          </div>

          <div v-if="overviewData.recentEnrollments?.length" class="space-y-4">
            <div
              v-for="enrollment in overviewData.recentEnrollments.slice(0, 5)"
              :key="enrollment.id"
              class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
            >
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                  <UIcon name="i-heroicons-user" class="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p class="font-medium text-gray-900 dark:text-gray-100">{{ enrollment.studentName || 'Student' }}</p>
                  <p class="text-sm text-gray-600 dark:text-gray-400">{{ enrollment.courseTitle || 'Course' }}</p>
                </div>
              </div>
              <div class="text-right">
                <p class="text-sm text-gray-600 dark:text-gray-400">{{ formatDate(enrollment.enrollmentDate) }}</p>
                <p class="text-sm font-medium text-green-600 dark:text-green-400">{{ formatCurrency(enrollment.amount || 0) }}</p>
              </div>
            </div>
          </div>

          <div v-else class="text-center py-8">
            <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <UIcon name="i-heroicons-user-plus" class="w-8 h-8 text-gray-400" />
            </div>
            <p class="text-gray-600 dark:text-gray-400">No recent enrollments</p>
          </div>
        </div>
      </div>

      <!-- Combined Analytics Chart -->
      <div v-if="combinedChartData.length" class="mt-8">
        <EnrollmentChart
          title="All Courses Enrollment Overview"
          subtitle="Combined enrollment statistics across all your courses"
          :data="combinedChartData"
          :loading="overviewLoading"
                     :error="overviewError ? String(overviewError) : ''"
          :is-refreshing="refreshMutation.isPending.value"
          @refresh="refreshOverview"
        />
      </div>

      <!-- Performance Insights -->
      <div v-if="overviewData.topCourses?.length" class="mt-8">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div class="flex items-center space-x-3 mb-6">
            <div class="w-10 h-10 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-light-bulb" class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Performance Insights</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">Key insights about your course portfolio</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div class="space-y-4">
              <h4 class="font-medium text-gray-900 dark:text-gray-100">Best Performing Course</h4>
              <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  {{ getBestPerformingCourse() }}
                </p>
              </div>
            </div>

            <div class="space-y-4">
              <h4 class="font-medium text-gray-900 dark:text-gray-100">Average Revenue per Course</h4>
              <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  {{ getAverageRevenuePerCourse() }}
                </p>
              </div>
            </div>

            <div class="space-y-4">
              <h4 class="font-medium text-gray-900 dark:text-gray-100">Total Students Reached</h4>
              <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  You have reached {{ overviewData.totalEnrollments }} students across {{ overviewData.totalCourses }} courses
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </UContainer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useProfessorEnrollments } from '~/composables/useProfessorEnrollments'
import EnrollmentChart from '~/components/common/EnrollmentChart.vue'

const { useProfessorOverview, useRefreshAllData } = useProfessorEnrollments()

const { 
  data: overviewData, 
  isLoading: overviewLoading, 
  error: overviewError,
  refetch: refreshOverview 
} = useProfessorOverview()

const refreshMutation = useRefreshAllData()

const refreshAllData = async () => {
  await refreshMutation.mutateAsync()
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency: 'RON'
  }).format(amount)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('ro-RO', {
    month: 'short',
    day: 'numeric'
  })
}

const combinedChartData = computed(() => {
  if (!overviewData.value?.monthlyStatistics?.length) return []

  return overviewData.value.monthlyStatistics
})

const getBestPerformingCourse = () => {
  if (!overviewData.value?.topCourses?.length) {
    return 'No course data available'
  }

  const best = overviewData.value.topCourses[0]
  return `${best.title} with ${best.enrollments} enrollments and ${formatCurrency(best.revenue)} revenue`
}

const getAverageRevenuePerCourse = () => {
  if (!overviewData.value?.totalCourses || !overviewData.value?.totalRevenue) {
    return 'No revenue data available'
  }

  const average = overviewData.value.totalRevenue / overviewData.value.totalCourses
  return formatCurrency(average)
}

definePageMeta({
  layout: 'default',
  middleware: 'professor'
})

useHead({
  title: 'Analytics Overview - Professor Dashboard'
})
</script> 
