<template>
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="w-10 h-10 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center">
          <UIcon name="i-heroicons-calendar-days" class="w-5 h-5 text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Enrollment Calendar</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400">View enrollment dates and student details</p>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <UButton
          color="gray"
          variant="soft"
          icon="i-heroicons-chevron-left"
          size="sm"
          @click="previousMonth"
        />
        <UButton
          color="gray"
          variant="soft"
          icon="i-heroicons-chevron-right"
          size="sm"
          @click="nextMonth"
        />
        <UButton
          v-if="showRefresh"
          color="gray"
          variant="soft"
          icon="i-heroicons-arrow-path"
          size="sm"
          :loading="isRefreshing"
          @click="$emit('refresh')"
        >
          Refresh
        </UButton>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="text-center">
        <UIcon name="i-heroicons-arrow-path" class="animate-spin h-8 w-8 text-primary-500 mx-auto mb-2" />
        <p class="text-sm text-gray-600 dark:text-gray-400">Loading calendar data...</p>
      </div>
    </div>

    <div v-else-if="error" class="text-center py-12">
      <div class="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
        <UIcon name="i-heroicons-exclamation-triangle" class="w-8 h-8 text-red-600 dark:text-red-400" />
      </div>
      <h4 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Failed to load calendar</h4>
      <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">{{ error }}</p>
      <UButton
        color="red"
        variant="soft"
        icon="i-heroicons-arrow-path"
        @click="$emit('refresh')"
      >
        Try Again
      </UButton>
    </div>

    <div v-else class="space-y-6">
      <!-- Calendar Header -->
      <div class="text-center">
        <h4 class="text-xl font-semibold text-gray-900 dark:text-gray-100">
          {{ currentMonthName }} {{ currentYear }}
        </h4>
      </div>

      <!-- Calendar Grid -->
      <div class="grid grid-cols-7 gap-1">
        <!-- Day headers -->
        <div 
          v-for="day in dayHeaders" 
          :key="day"
          class="p-3 text-center text-sm font-medium text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
        >
          {{ day }}
        </div>

        <!-- Calendar days -->
        <div
          v-for="day in calendarDays"
          :key="`${day.date}-${day.isCurrentMonth}`"
          class="relative min-h-[80px] p-2 border border-gray-200 dark:border-gray-700 rounded-lg transition-colors duration-200"
          :class="{
            'bg-gray-50 dark:bg-gray-700/30': !day.isCurrentMonth,
            'bg-white dark:bg-gray-800': day.isCurrentMonth,
            'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-700': day.hasEnrollments,
            'hover:bg-gray-50 dark:hover:bg-gray-700/50': day.isCurrentMonth && !day.hasEnrollments
          }"
        >
          <!-- Day number -->
          <div 
            class="text-sm font-medium mb-1"
            :class="{
              'text-gray-400 dark:text-gray-600': !day.isCurrentMonth,
              'text-gray-900 dark:text-gray-100': day.isCurrentMonth && !day.hasEnrollments,
              'text-primary-700 dark:text-primary-300': day.hasEnrollments
            }"
          >
            {{ day.dayNumber }}
          </div>

          <!-- Enrollment indicator -->
          <div v-if="day.hasEnrollments" class="space-y-1">
            <div 
              class="w-full h-2 bg-primary-500 rounded-full"
              :title="`${day.enrollmentCount} enrollment${day.enrollmentCount > 1 ? 's' : ''}`"
            ></div>
            <div class="text-xs text-primary-600 dark:text-primary-400 font-medium">
              {{ day.enrollmentCount }} student{{ day.enrollmentCount > 1 ? 's' : '' }}
            </div>
          </div>

          <!-- Click overlay for enrollment details -->
          <button
            v-if="day.hasEnrollments"
            @click="showEnrollmentDetails(day)"
            class="absolute inset-0 w-full h-full bg-transparent hover:bg-primary-100/50 dark:hover:bg-primary-900/30 rounded-lg transition-colors duration-200"
            :title="`View ${day.enrollmentCount} enrollment${day.enrollmentCount > 1 ? 's' : ''} on ${formatDate(day.date)}`"
          />
        </div>
      </div>

      <!-- Legend -->
      <div class="flex items-center justify-center space-x-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div class="flex items-center space-x-2">
          <div class="w-4 h-4 bg-primary-500 rounded-full"></div>
          <span class="text-sm text-gray-600 dark:text-gray-400">Enrollment Date</span>
        </div>
        <div class="flex items-center space-x-2">
          <div class="w-4 h-4 bg-gray-200 dark:bg-gray-600 rounded-full"></div>
          <span class="text-sm text-gray-600 dark:text-gray-400">No Enrollments</span>
        </div>
      </div>
    </div>

    <!-- Enrollment Details Modal -->
    <UModal v-model="showModal" :ui="{ width: 'sm:max-w-md' }">
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-semibold">
              Enrollments on {{ formatDate(selectedDay?.date || '') }}
            </h3>
            <UButton
              color="gray"
              variant="ghost"
              icon="i-heroicons-x-mark"
              @click="showModal = false"
            />
          </div>
        </template>

        <div v-if="selectedDay?.students" class="space-y-3">
          <div
            v-for="(student, index) in selectedDay.students"
            :key="index"
            class="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
          >
            <div class="w-10 h-10 bg-primary-100 dark:bg-primary-800 rounded-full flex items-center justify-center">
              <UIcon name="i-heroicons-user" class="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div class="flex-1">
              <p class="font-medium text-gray-900 dark:text-gray-100">{{ student.name }}</p>
              <p class="text-sm text-gray-600 dark:text-gray-400">{{ student.email }}</p>
            </div>
          </div>
        </div>

        <template #footer>
          <div class="flex justify-end">
            <UButton color="gray" @click="showModal = false">
              Close
            </UButton>
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface EnrollmentDate {
  date: string
  count: number
  students: Array<{ name: string; email: string }>
}

interface CalendarDay {
  date: string
  dayNumber: number
  isCurrentMonth: boolean
  hasEnrollments: boolean
  enrollmentCount: number
  students?: Array<{ name: string; email: string }>
}

interface Props {
  data: EnrollmentDate[]
  loading?: boolean
  error?: string
  showRefresh?: boolean
  isRefreshing?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  error: '',
  showRefresh: true,
  isRefreshing: false
})

const emit = defineEmits<{
  refresh: []
}>()

const currentDate = ref(new Date())
const showModal = ref(false)
const selectedDay = ref<CalendarDay | null>(null)

const dayHeaders = ['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum']

const currentMonth = computed(() => currentDate.value.getMonth())
const currentYear = computed(() => currentDate.value.getFullYear())
const currentMonthName = computed(() => {
  return currentDate.value.toLocaleDateString('ro-RO', { month: 'long' })
})

const enrollmentMap = computed(() => {
  const map = new Map<string, EnrollmentDate>()
  props.data?.forEach(enrollment => {
    map.set(enrollment.date, enrollment)
  })
  return map
})

const calendarDays = computed(() => {
  const year = currentYear.value
  const month = currentMonth.value
  
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  const startDate = new Date(firstDay)
  const dayOfWeek = firstDay.getDay()
  const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1
  startDate.setDate(firstDay.getDate() - daysToSubtract)
  
  const days: CalendarDay[] = []
  const currentDateIter = new Date(startDate)
  
  for (let i = 0; i < 42; i++) {
    const dateStr = currentDateIter.toISOString().split('T')[0]
    const enrollment = enrollmentMap.value.get(dateStr)
    
    days.push({
      date: dateStr,
      dayNumber: currentDateIter.getDate(),
      isCurrentMonth: currentDateIter.getMonth() === month,
      hasEnrollments: !!enrollment,
      enrollmentCount: enrollment?.count || 0,
      students: enrollment?.students
    })
    
    currentDateIter.setDate(currentDateIter.getDate() + 1)
  }
  
  return days
})

const previousMonth = () => {
  currentDate.value = new Date(currentYear.value, currentMonth.value - 1, 1)
}

const nextMonth = () => {
  currentDate.value = new Date(currentYear.value, currentMonth.value + 1, 1)
}

const showEnrollmentDetails = (day: CalendarDay) => {
  selectedDay.value = day
  showModal.value = true
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('ro-RO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
</script> 
