<template>
  <div class="bg-gray-900 dark:bg-gray-800 py-3 text-white">
    <UContainer>
      <div class="flex items-center space-x-3 text-sm">
        <NuxtLink to="/professor/dashboard" class="text-gray-300 hover:text-primary-400">Dashboard</NuxtLink>
        <UIcon name="i-heroicons-chevron-right" class="h-3 w-3 text-gray-500" />
        <NuxtLink to="/professor/dashboard" class="text-gray-300 hover:text-primary-400">My Courses</NuxtLink>
        <UIcon name="i-heroicons-chevron-right" class="h-3 w-3 text-gray-500" />
        <span class="text-white font-medium truncate max-w-[400px]">{{ course?.title || 'Course Management' }}</span>
      </div>
    </UContainer>
  </div>

  <UContainer class="py-8 md:py-12">
    <div v-if="loading" class="flex justify-center py-16">
      <UIcon name="i-heroicons-arrow-path" class="animate-spin h-8 w-8 text-primary-500" />
    </div>

    <template v-else-if="course">
      <!-- Header Section with Actions -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden mb-8">
        <div class="p-6 md:p-8">
          <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-6">
            <div>
              <h1 class="text-2xl md:text-3xl font-bold mb-3">{{ course.title }}</h1>
              <div class="flex items-center mb-4 text-sm space-x-4">
                <div class="flex items-center">
                  <UIcon name="i-heroicons-academic-cap" class="mr-1 text-primary-500" />
                  <span>{{ course.domain }}</span>
                </div>
                <div class="flex items-center">
                  <UIcon name="i-heroicons-language" class="mr-1 text-primary-500" />
                  <span>{{ languageName }}</span>
                </div>
                <UBadge :color="course.isActive ? 'green' : 'red'">
                  {{ course.isActive ? 'Active' : 'Inactive' }}
                </UBadge>
              </div>
            </div>
            
            <div class="flex flex-col sm:flex-row gap-3">
              <UButton
                color="primary"
                icon="i-heroicons-pencil-square"
                @click="editCourse"
              >
                Edit Course
              </UButton>
              <UButton
                color="gray"
                variant="soft"
                icon="i-heroicons-eye"
                :to="`/courses/${course._id}`"
              >
                Student View
              </UButton>
              <UButton
                :color="course.isActive ? 'red' : 'green'"
                variant="soft"
                :icon="course.isActive ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'"
                @click="toggleCourseStatus"
                :loading="isTogglingStatus"
              >
                {{ course.isActive ? 'Deactivate' : 'Activate' }}
              </UButton>
            </div>
          </div>
          
          <p class="text-gray-600 dark:text-gray-300 mb-6">
            {{ course.description }}
          </p>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 dark:text-gray-400">Enrolled Students</p>
              <p class="text-2xl font-bold text-blue-600 dark:text-blue-400">{{ course.studentsEnrolled?.length || 0 }}</p>
            </div>
            <div class="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-user-group" class="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 dark:text-gray-400">Available Slots</p>
              <p class="text-2xl font-bold text-green-600 dark:text-green-400">{{ course.availableSlots }}</p>
            </div>
            <div class="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-users" class="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 dark:text-gray-400">Total Sessions</p>
              <p class="text-2xl font-bold text-purple-600 dark:text-purple-400">{{ course.sessions }}</p>
            </div>
            <div class="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-calendar-days" class="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600 dark:text-gray-400">Course Fee</p>
              <p class="text-2xl font-bold text-amber-600 dark:text-amber-400">{{ course.cost }} {{ course.priceUnit || 'RON' }}</p>
            </div>
            <div class="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-banknotes" class="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
        </div>
      </div>

      <!-- Course Details and Content -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-8">
          <!-- Course Content Management -->
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-semibold">Course Content</h2>
              <UButton
                color="primary"
                variant="soft"
                icon="i-heroicons-pencil-square"
                size="sm"
                @click="editCourse"
              >
                Manage Content
              </UButton>
            </div>
            
            <CourseModules :modules="courseModules" />
          </div>

          <!-- Enrolled Students -->
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-semibold">Enrolled Students</h2>
              <UButton
                color="blue"
                variant="soft"
                icon="i-heroicons-chart-bar"
                size="sm"
                :to="`/professor/courses/${course._id}/analytics`"
              >
                View Analytics
              </UButton>
            </div>
            
            <div v-if="enrolledStudents && enrolledStudents.length > 0" class="space-y-4">
              <div 
                v-for="(student, index) in enrolledStudents" 
                :key="student._id || student.id || index"
                class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 bg-primary-100 dark:bg-primary-800 rounded-full flex items-center justify-center">
                    <UIcon name="i-heroicons-user" class="w-5 h-5 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <p class="font-medium text-gray-900 dark:text-gray-100">{{ student.name || `Student ${index + 1}` }}</p>
                    <p class="text-sm text-gray-600 dark:text-gray-400">{{ student.email || 'No email available' }}</p>
                  </div>
                </div>
                <div class="flex items-center space-x-2">
                  <UBadge color="green" variant="soft">
                    {{ student.preferredLanguage || 'en' }}
                  </UBadge>
                  <UButton
                    color="gray"
                    variant="soft"
                    icon="i-heroicons-envelope"
                    size="sm"
                    @click="contactStudent(student)"
                  >
                    Contact
                  </UButton>
                </div>
              </div>
            </div>
            
            <div v-else-if="course.studentsEnrolled && course.studentsEnrolled.length > 0" class="space-y-4">
              <div 
                v-for="(studentId, index) in course.studentsEnrolled" 
                :key="studentId"
                class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 bg-primary-100 dark:bg-primary-800 rounded-full flex items-center justify-center">
                    <UIcon name="i-heroicons-user" class="w-5 h-5 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div>
                    <p class="font-medium text-gray-900 dark:text-gray-100">Student {{ index + 1 }}</p>
                    <p class="text-sm text-gray-600 dark:text-gray-400">ID: {{ studentId }}</p>
                  </div>
                </div>
                <div class="flex items-center space-x-2">
                  <UButton
                    color="gray"
                    variant="soft"
                    icon="i-heroicons-envelope"
                    size="sm"
                  >
                    Contact
                  </UButton>
                </div>
              </div>
            </div>
            
            <div v-else class="text-center py-12">
              <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <UIcon name="i-heroicons-user-group" class="w-8 h-8 text-gray-400" />
              </div>
              <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No Students Enrolled</h3>
              <p class="text-gray-600 dark:text-gray-400">Students will appear here once they enroll in your course.</p>
            </div>
          </div>
        </div>
        
        <!-- Sidebar -->
        <div class="lg:col-span-1 space-y-6">
          <!-- Course Details -->
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 class="font-medium mb-4">Course Details</h3>
            <div class="space-y-4">
              <div class="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                <div class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Start Date</div>
                <div class="font-medium">{{ formatDate(course.startDate) }}</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                <div class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">End Date</div>
                <div class="font-medium">{{ formatDate(course.endDate) }}</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                <div class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Duration</div>
                <div class="font-medium">{{ courseDurationInWeeks }} weeks</div>
              </div>
              <div class="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                <div class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Language</div>
                <div class="font-medium">{{ languageName }}</div>
              </div>
            </div>
          </div>
          
          <!-- Quick Actions -->
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h3 class="font-medium mb-4">Quick Actions</h3>
            <div class="space-y-3">
              <UButton
                color="blue"
                variant="soft"
                icon="i-heroicons-chart-bar"
                block
                :to="`/professor/courses/${course._id}/analytics`"
              >
                View Analytics
              </UButton>
              <UButton
                color="gray"
                variant="soft"
                icon="i-heroicons-document-duplicate"
                block
                @click="duplicateCourse"
              >
                Duplicate Course
              </UButton>
              <UButton
                color="gray"
                variant="soft"
                icon="i-heroicons-share"
                block
                @click="shareCourse"
              >
                Share Course
              </UButton>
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
          to="/professor/dashboard"
        >
          Return to Dashboard
        </UButton>
      </template>
    </UAlert>
  </UContainer>
</template>

<script setup lang="ts">
// Add middleware definition at the top
definePageMeta({
  middleware: ['professor']
});

import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { format, differenceInWeeks } from 'date-fns'
import CourseModules from '~/components/courses/CourseModules.vue'
import { getLanguageName } from '~/utils/language'
import { api } from '~/services/api'
import { useNotification } from '~/composables/useNotification'
import type { Course } from '~/types/models'

const route = useRoute()
const router = useRouter()
const { showSuccess, showError } = useNotification()

// State
const course = ref<Course | null>(null)
const loading = ref(true)
const isTogglingStatus = ref(false)
const enrolledStudents = ref<any[]>([])

// Computed properties
const languageName = computed(() => {
  return course.value?.language ? getLanguageName(course.value.language) : 'Unknown'
})

const courseDurationInWeeks = computed(() => {
  if (!course.value?.startDate || !course.value?.endDate) return 0
  return differenceInWeeks(new Date(course.value.endDate), new Date(course.value.startDate))
})

const courseModules = computed(() => {
  return course.value?.modules || []
})

// Methods
const formatDate = (dateString: string) => {
  if (!dateString) return 'Not set'
  return format(new Date(dateString), 'MMM dd, yyyy')
}

const fetchCourse = async () => {
  try {
    loading.value = true
    const courseId = route.params.id as string
    const response = await api.getCourse(courseId)
    
    if (response) {
      course.value = response
      
      // Fetch enrolled students data if there are any
      if (response.studentsEnrolled && response.studentsEnrolled.length > 0) {
        await fetchEnrolledStudents(response.studentsEnrolled)
      }
    } else {
      course.value = null
    }
  } catch (error) {
    console.error('Error fetching course:', error)
    course.value = null
  } finally {
    loading.value = false
  }
}

const fetchEnrolledStudents = async (studentIds: string[]) => {
  try {
    const students = await Promise.all(
      studentIds.map(async (studentId) => {
        try {
          const student = await api.getUserById(studentId)
          if (student) {
            return student
          } else {
            // Return a fallback object if student not found
            return { 
              _id: studentId, 
              name: `Student ${studentId.slice(-4)}`, 
              email: 'No email available',
              preferredLanguage: 'en'
            }
          }
        } catch (error) {
          console.error(`Error fetching student ${studentId}:`, error)
          // Return a fallback object on error
          return { 
            _id: studentId, 
            name: `Student ${studentId.slice(-4)}`, 
            email: 'No email available',
            preferredLanguage: 'en'
          }
        }
      })
    )
    enrolledStudents.value = students.filter(student => student !== null)
    console.log('Fetched enrolled students:', enrolledStudents.value)
  } catch (error) {
    console.error('Error fetching enrolled students:', error)
    enrolledStudents.value = []
  }
}

const refreshCourse = async () => {
  await fetchCourse()
}

const editCourse = () => {
  // Navigate back to dashboard with edit mode
  router.push(`/professor/dashboard?edit=${course.value?._id}`)
}

const toggleCourseStatus = async () => {
  if (!course.value) return
  
  try {
    isTogglingStatus.value = true
    const updatedCourse = {
      ...course.value,
      isActive: !course.value.isActive
    }
    
    await api.updateCourseApi(course.value._id, updatedCourse)
    course.value.isActive = !course.value.isActive
    
    showSuccess(`Course ${course.value.isActive ? 'activated' : 'deactivated'} successfully!`)
  } catch (error: any) {
    console.error('Error toggling course status:', error)
    showError(error?.message || 'Failed to update course status')
  } finally {
    isTogglingStatus.value = false
  }
}

const duplicateCourse = () => {
  // TODO: Implement course duplication
  showSuccess('Course duplication feature coming soon!')
}

const shareCourse = () => {
  // Copy course URL to clipboard
  const courseUrl = `${window.location.origin}/courses/${course.value?._id}`
  navigator.clipboard.writeText(courseUrl)
  showSuccess('Course link copied to clipboard!')
}

const contactStudent = (student: any) => {
  // Open email client with student's email
  if (student.email && student.email !== 'No email available') {
    window.location.href = `mailto:${student.email}?subject=Regarding ${course.value?.title || 'Course'}`
  } else {
    showError('Student email not available')
  }
}

// Lifecycle
onMounted(() => {
  fetchCourse()
})
</script> 