<template>
  <UCard
      :ui="{ root: 'overflow-hidden bg-white dark:bg-gray-900 rounded-lg shadow transition-transform hover:shadow-lg hover:scale-[1.02] h-full' }"
  >
    <div class="flex flex-col h-full">
      <!-- Image -->
      <div class="h-48 bg-gray-100 dark:bg-gray-800 overflow-hidden relative">
        <div v-if="imageLoading" class="absolute inset-0 flex items-center justify-center">
          <UIcon name="i-heroicons-photo" class="h-12 w-12 text-gray-400" />
        </div>
        <img
            :src="course.image || 'https://placehold.co/600x400/e2e8f0/64748b?text=Course+Image'"
            :alt="course.title"
            class="w-full h-full object-cover transition-opacity duration-300"
            :class="{ 'opacity-0': imageLoading, 'opacity-100': !imageLoading }"
            loading="lazy"
            @error="handleImageError"
            @load="imageLoading = false"
        />
        
        <!-- Enrollment Status Badge -->
        <div class="absolute top-3 right-3">
          <UBadge 
            :color="enrollmentStatusColor" 
            :variant="enrollmentStatusVariant"
            size="sm"
          >
            {{ enrollmentStatusText }}
          </UBadge>
        </div>
      </div>

      <!-- Card content area -->
      <div class="flex-1 p-4 space-y-4 flex flex-col">
        <!-- Title & Price -->
        <div>
          <h3 class="text-lg font-semibold line-clamp-2 leading-tight">{{ course.title }}</h3>
          <div class="mt-2 text-primary-500 dark:text-primary-400 font-medium text-lg">
            {{ course.cost }} {{ displayPriceUnit }}
          </div>
        </div>

        <!-- Description -->
        <div class="flex-1">
          <p class="text-gray-600 dark:text-gray-300 text-sm leading-relaxed line-clamp-3">
            {{ course.description }}
          </p>
        </div>

        <!-- Meta grid -->
        <div class="grid grid-cols-2 gap-x-3 gap-y-3 text-xs">
          <div class="flex items-center gap-2">
            <UIcon name="i-heroicons-academic-cap" class="text-primary-500 flex-shrink-0 w-4 h-4" />
            <span class="truncate">{{ course.domain }}</span>
          </div>
          <div class="flex items-center gap-2">
            <UIcon name="i-heroicons-language" class="text-primary-500 flex-shrink-0 w-4 h-4" />
            <span class="truncate">{{ getLanguageName(course.language) }}</span>
          </div>
          <div class="flex items-center gap-2">
            <UIcon name="i-heroicons-calendar" class="text-primary-500 flex-shrink-0 w-4 h-4" />
            <span class="truncate">{{ formattedDateRange }}</span>
          </div>
          <div class="flex items-center gap-2">
            <UIcon name="i-heroicons-clock" class="text-primary-500 flex-shrink-0 w-4 h-4" />
            <span class="truncate">{{ course.sessions }} sessions</span>
          </div>
          <div class="flex items-center gap-2 col-span-2">
            <UIcon name="i-heroicons-user-group" class="text-primary-500 flex-shrink-0 w-4 h-4" />
            <span class="truncate">{{ course.availableSlots }} slots available</span>
          </div>
        </div>

        <!-- Enrollment Warning (if not available) -->
        <div v-if="!isEnrollmentAvailable" class="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
          <div class="flex items-center gap-2">
            <UIcon name="i-heroicons-exclamation-triangle" class="text-amber-600 dark:text-amber-400 w-4 h-4 flex-shrink-0" />
            <span class="text-sm text-amber-800 dark:text-amber-200">
              {{ enrollmentWarningText }}
            </span>
          </div>
        </div>

        <!-- Footer -->
        <div class="pt-4 border-t border-gray-100 dark:border-gray-800">
          <UButton
              block
              color="primary"
              variant="solid"
              :to="`/courses/${course._id}`"
              size="sm"
              :ui="{ rounded: 'rounded-lg' }"
          >
            {{ isEnrollmentAvailable ? 'View Details & Enroll' : 'View Details' }}
          </UButton>
        </div>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import { defineProps, computed, ref } from 'vue'
import type { Course } from '~/types/models'
import { format } from 'date-fns'
import { getLanguageName } from '~/utils/language'

const props = defineProps({
  course: {
    type: Object as () => Course,
    required: true
  },
  priceUnit: {
    type: String,
    default: 'RON'
  }
})

const imageLoading = ref(true)

function formatDate(d: string) {
  return format(new Date(d), 'dd MMM yyyy')
}

const formattedDateRange = computed(() => {
  const start = formatDate(props.course.startDate)
  const end = formatDate(props.course.endDate)
  return `${start} – ${end}`
})

const displayPriceUnit = computed(() => {
  return props.course.priceUnit || props.priceUnit
})

const isEnrollmentAvailable = computed(() => {
  const course = props.course
  
  if (!course.isActive) {
    return false
  }
  
  if (course.availableSlots <= 0) {
    return false
  }
  
  const courseStartDate = new Date(course.startDate)
  const today = new Date()
  if (courseStartDate < today) {
    return false
  }
  
  return true
})

const enrollmentStatusColor = computed(() => {
  if (!props.course.isActive) return 'red'
  if (props.course.availableSlots <= 0) return 'red'
  
  const courseStartDate = new Date(props.course.startDate)
  const today = new Date()
  if (courseStartDate < today) return 'orange'
  
  if (props.course.availableSlots <= 5) return 'amber'
  return 'green'
})

const enrollmentStatusVariant = computed(() => {
  return isEnrollmentAvailable.value ? 'solid' : 'soft'
})

const enrollmentStatusText = computed(() => {
  if (!props.course.isActive) return 'Inactive'
  if (props.course.availableSlots <= 0) return 'Full'
  
  const courseStartDate = new Date(props.course.startDate)
  const today = new Date()
  if (courseStartDate < today) return 'Started'
  
  if (props.course.availableSlots <= 5) return 'Few Spots'
  return 'Available'
})

const enrollmentWarningText = computed(() => {
  if (!props.course.isActive) return 'This course is currently inactive and not accepting enrollments.'
  if (props.course.availableSlots <= 0) return 'This course is full. No enrollment slots available.'
  
  const courseStartDate = new Date(props.course.startDate)
  const today = new Date()
  if (courseStartDate < today) return 'This course has already started. Enrollment is closed.'
  
  return 'Enrollment may be limited.'
})

function handleImageError(event: Event) {
  const target = event.target as HTMLImageElement
  target.src = 'https://placehold.co/600x400/e2e8f0/64748b?text=Course+Image'
  imageLoading.value = false
  console.warn(`Failed to load image for course: ${props.course.title}`)
}
</script>

<style scoped>
/* Ensure proper text wrapping and line breaks */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-wrap: break-word;
  word-break: break-word;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-wrap: break-word;
  word-break: break-word;
}

/* Ensure consistent card heights */
.h-full {
  height: 100%;
}

/* Better responsive text sizing */
@media (max-width: 640px) {
  .text-lg {
    font-size: 1rem;
    line-height: 1.5rem;
  }
}
</style>
