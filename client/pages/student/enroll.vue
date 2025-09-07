<template>
  <UContainer class="py-8 md:py-24">
    <div class="space-y-8">
      <!-- Page Header -->
      <div>
        <h1 class="text-2xl md:text-3xl font-bold">Course Enrollment</h1>
        <p class="text-gray-600 dark:text-gray-300 mt-1">
          Browse and enroll in available courses
        </p>
      </div>

      <!-- Filters -->
      <UCard>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <UInput
            v-model="searchQuery"
            placeholder="Search courses..."
            icon="i-heroicons-magnifying-glass"
            @update:model-value="debouncedSearch"
          />
          
          <USelectMenu
            v-model="selectedDomain"
            :options="domainOptions"
            placeholder="All Domains"
            @update:model-value="filterCourses"
          />
          
          <USelectMenu
            v-model="selectedLanguage"
            :options="languageOptions"
            placeholder="All Languages"
            @update:model-value="filterCourses"
          />
          
          <USelectMenu
            v-model="availabilityFilter"
            :options="availabilityOptions"
            placeholder="All Courses"
            @update:model-value="filterCourses"
          />
        </div>
      </UCard>

      <!-- Loading state -->
      <div v-if="isLoading" class="py-12 flex justify-center">
        <UIcon name="i-heroicons-arrow-path" class="animate-spin h-8 w-8 text-primary-500" />
      </div>

      <!-- No courses state -->
      <UCard v-else-if="filteredCourses.length === 0" class="text-center py-8">
        <div class="flex flex-col items-center">
          <UIcon name="i-heroicons-academic-cap" class="h-16 w-16 text-gray-300 mb-4" />
          <h3 class="text-lg font-medium text-gray-900 dark:text-white">No courses found</h3>
          <p class="text-gray-500 dark:text-gray-400 max-w-sm mt-2">
            {{ searchQuery || selectedDomain || selectedLanguage ? 'No courses match your search criteria.' : 'No courses are currently available for enrollment.' }}
          </p>
          <UButton
            v-if="searchQuery || selectedDomain || selectedLanguage"
            color="gray"
            class="mt-4"
            @click="clearFilters"
          >
            Clear Filters
          </UButton>
        </div>
      </UCard>

      <!-- Course grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <UCard
          v-for="course in paginatedCourses"
          :key="course._id"
          class="flex flex-col h-full"
        >
          <div class="flex-1">
            <!-- Course Image -->
            <div class="relative h-48 mb-4 rounded-t-md overflow-hidden">
              <img
                :src="course.image || '/images/course-placeholder.jpg'"
                alt="Course cover"
                class="w-full h-full object-cover"
              >
              <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/60 to-transparent"></div>
              <div class="absolute bottom-0 left-0 p-4">
                <h3 class="text-white font-bold text-lg">{{ course.title }}</h3>
              </div>
              
              <!-- Availability Badge -->
              <div class="absolute top-4 right-4">
                <UBadge 
                  :color="getAvailabilityColor(course.availability)" 
                  :variant="course.availability?.isAvailable ? 'solid' : 'soft'"
                >
                  {{ getAvailabilityText(course.availability) }}
                </UBadge>
              </div>
            </div>
            
            <!-- Course Info -->
            <div class="space-y-4">
              <div class="flex justify-between items-start">
                <UBadge color="primary">{{ course.domain }}</UBadge>
                <UBadge color="gray">{{ getLanguageName(course.language) }}</UBadge>
              </div>
              
              <p class="text-sm text-gray-600 dark:text-gray-300 line-clamp-3">
                {{ course.description }}
              </p>
              
              <!-- Course Details -->
              <div class="grid grid-cols-2 gap-2 text-sm">
                <div class="flex items-center gap-1">
                  <UIcon name="i-heroicons-calendar" class="text-primary-500 w-4 h-4" />
                  <span>{{ formatDateShort(course.startDate) }}</span>
                </div>
                <div class="flex items-center gap-1">
                  <UIcon name="i-heroicons-clock" class="text-primary-500 w-4 h-4" />
                  <span>{{ course.sessions }} sessions</span>
                </div>
                <div class="flex items-center gap-1">
                  <UIcon name="i-heroicons-users" class="text-primary-500 w-4 h-4" />
                  <span>{{ course.availability?.availableSlots || 0 }} slots left</span>
                </div>
                <div class="flex items-center gap-1">
                  <UIcon name="i-heroicons-currency-dollar" class="text-primary-500 w-4 h-4" />
                  <span>{{ course.cost }} {{ course.priceUnit || 'RON' }}</span>
                </div>
              </div>
              
              <!-- Availability Details -->
              <div v-if="course.availability && !course.availability.isAvailable" class="p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                <div class="flex items-center gap-2">
                  <UIcon name="i-heroicons-exclamation-triangle" class="text-red-500 w-4 h-4" />
                  <span class="text-sm text-red-700 dark:text-red-300">
                    {{ course.availability.reason }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Action Buttons -->
          <div class="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
            <UButton
              color="gray"
              variant="soft"
              size="sm"
              class="flex-1"
              :to="`/courses/${course._id}`"
            >
              View Details
            </UButton>
            
            <UButton
              v-if="course.availability?.isAvailable"
              color="primary"
              size="sm"
              class="flex-1"
              :loading="isEnrolling && enrollingCourseId === course._id"
              @click="enrollInCourse(course)"
            >
              Enroll Now
            </UButton>
            
            <UButton
              v-else-if="course.availability?.isAlreadyEnrolled"
              color="green"
              variant="soft"
              size="sm"
              class="flex-1"
              disabled
            >
              Already Enrolled
            </UButton>
            
            <UButton
              v-else
              color="gray"
              variant="soft"
              size="sm"
              class="flex-1"
              disabled
            >
              Not Available
            </UButton>
          </div>
        </UCard>
      </div>
      
      <!-- Pagination -->
      <div v-if="totalPages > 1" class="mt-8 flex justify-center">
        <UPagination
          v-model="currentPage"
          :page-count="totalPages"
          :total="filteredCourses.length"
          @update:model-value="handlePageChange"
        />
      </div>
    </div>
  </UContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { format, parseISO } from 'date-fns'
import { useAuth } from '~/composables/useAuth'
import { useEnrollments } from '~/composables/useEnrollments'
import { getLanguageName } from '~/utils/language'
import { debounce } from 'lodash-es'
import type { Course } from '~/types/models'

definePageMeta({
  middleware: ['student']
});

const { user, checkAuth } = useAuth()
const { enroll, isEnrolling, checkAvailability } = useEnrollments()

const isLoading = ref(true)
const courses = ref<Course[]>([])
const filteredCourses = ref<Course[]>([])
const enrollingCourseId = ref<string | null>(null)

const searchQuery = ref('')
const selectedDomain = ref('')
const selectedLanguage = ref('')
const availabilityFilter = ref('')

const currentPage = ref(1)
const itemsPerPage = ref(9)
const totalPages = computed(() => Math.ceil(filteredCourses.value.length / itemsPerPage.value) || 1)

const courseAvailability = ref<Record<string, any>>({})

const domainOptions = computed(() => {
  const domains = new Set<string>()
  courses.value.forEach(course => domains.add(course.domain))
  return [
    { label: 'All Domains', value: '' },
    ...Array.from(domains).map(domain => ({ label: domain, value: domain }))
  ]
})

const languageOptions = computed(() => {
  const languages = new Set<string>()
  courses.value.forEach(course => languages.add(course.language))
  return [
    { label: 'All Languages', value: '' },
    ...Array.from(languages).map(lang => ({ 
      label: getLanguageName(lang), 
      value: lang 
    }))
  ]
})

const availabilityOptions = [
  { label: 'All Courses', value: '' },
  { label: 'Available Only', value: 'available' },
  { label: 'Full Courses', value: 'full' },
  { label: 'Already Enrolled', value: 'enrolled' }
]

const paginatedCourses = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredCourses.value.slice(start, end)
})

const debouncedSearch = debounce(() => {
  filterCourses()
}, 300)

onMounted(async () => {
  checkAuth()
  await loadCourses()
})

async function loadCourses() {
  isLoading.value = true
  
  try {
    const { getCourses } = await import('~/services/api')
    const response = await getCourses({ isActive: true })
    
    if (response.isSuccess && response.data) {
      courses.value = response.data.courses || []
      
      await loadCourseAvailability()
      
      filterCourses()
    } else {
      courses.value = []
      filteredCourses.value = []
    }
    
  } catch (error: any) {
    console.error('Error loading courses:', error)
    courses.value = []
    filteredCourses.value = []
  } finally {
    isLoading.value = false
  }
}

async function loadCourseAvailability() {
  try {
    const availabilityPromises = courses.value.map(async (course) => {
      try {
        const availability = await checkAvailability(course._id)
        if (availability) {
          courseAvailability.value[course._id] = availability
        }
      } catch (error) {
        console.error(`Error checking availability for course ${course._id}:`, error)
      }
    })
    
    await Promise.all(availabilityPromises)
  } catch (error) {
    console.error('Error loading course availability:', error)
  }
}

function filterCourses() {
  let filtered = [...courses.value]
  
  filtered = filtered.map(course => ({
    ...course,
    availability: courseAvailability.value[course._id]
  }))
  
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase().trim()
    filtered = filtered.filter(course => 
      course.title.toLowerCase().includes(query) ||
      course.description.toLowerCase().includes(query) ||
      course.domain.toLowerCase().includes(query)
    )
  }
  
  if (selectedDomain.value) {
    filtered = filtered.filter(course => course.domain === selectedDomain.value)
  }
  
  if (selectedLanguage.value) {
    filtered = filtered.filter(course => course.language === selectedLanguage.value)
  }
  
  if (availabilityFilter.value) {
    filtered = filtered.filter(course => {
      const availability = course.availability
      if (!availability) return false
      
      switch (availabilityFilter.value) {
        case 'available':
          return availability.isAvailable
        case 'full':
          return availability.availableSlots === 0
        case 'enrolled':
          return availability.isAlreadyEnrolled
        default:
          return true
      }
    })
  }
  
  filteredCourses.value = filtered
  currentPage.value = 1
}

function clearFilters() {
  searchQuery.value = ''
  selectedDomain.value = ''
  selectedLanguage.value = ''
  availabilityFilter.value = ''
  filterCourses()
}

async function enrollInCourse(course: Course) {
  if (!course.availability?.isAvailable) {
    return
  }
  
  enrollingCourseId.value = course._id
  
  try {
    await enroll(course._id)
    
    await loadCourseAvailability()
    filterCourses()
    
    await navigateTo('/student/dashboard')
  } catch (error: any) {
    console.error('Enrollment error:', error)
  } finally {
    enrollingCourseId.value = null
  }
}

function handlePageChange(page: number) {
  currentPage.value = page
}

function formatDateShort(dateString: string | Date) {
  const date = typeof dateString === 'string' ? parseISO(dateString) : dateString
  return format(date, 'MMM d, yyyy')
}

function getAvailabilityColor(availability: any) {
  if (!availability) return 'gray'
  if (availability.isAlreadyEnrolled) return 'green'
  if (availability.isAvailable) return 'blue'
  if (availability.availableSlots === 0) return 'red'
  if (availability.hasStarted) return 'orange'
  return 'gray'
}

function getAvailabilityText(availability: any) {
  if (!availability) return 'Unknown'
  if (availability.isAlreadyEnrolled) return 'Enrolled'
  if (availability.isAvailable) return 'Available'
  if (availability.availableSlots === 0) return 'Full'
  if (availability.hasStarted) return 'Started'
  return 'Unavailable'
}

watch([selectedDomain, selectedLanguage, availabilityFilter], () => {
  filterCourses()
})
</script> 
