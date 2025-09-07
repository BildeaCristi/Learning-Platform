<template>
  <UContainer class="py-8 md:py-24">
    <div class="space-y-6 md:space-y-8">
      <!-- Page Title -->
      <div>
        <h1 class="text-2xl md:text-3xl font-bold">Explore Our Courses</h1>
        <p class="text-gray-600 dark:text-gray-300 mt-2">
          Discover learning opportunities tailored to your needs
        </p>
      </div>

      <!-- Search and Filters -->
      <FiltersPanel
        :search-query="searchInput"
        :start-date="startDateInput"
        :end-date="endDateInput"
        :domain-filter="domainInput"
        :language-filter="languageInput"
        :status-filter="statusInput"
        :sessions-filter="sessionsInput"
        :availability-filter="availabilityInput"
        :min-price="minPriceInput"
        :max-price="maxPriceInput"
        :sort-filter="sortInput"
        :domain-options="domainOptions"
        :language-options="languageOptions"
        :status-options="statusOptions"
        :session-options="sessionOptions"
        :availability-options="availabilityOptions"
        :sort-options="sortOptions"
        @update:search="handleSearchUpdate"
        @update:dates="updateDateInputs"
        @update:domain="updateDomain"
        @update:language="updateLanguage"
        @update:status="updateStatus"
        @update:sessions="updateSessions"
        @update:availability="updateAvailability"
        @update:price-range="updatePriceRange"
        @update:sort="updateSort"
      />

      <!-- Active Filters -->
      <ActiveFilters
        :filters="activeFilters"
        @clear-all="clearAllFilters"
      />

      <!-- Course List -->
      <CourseList
        :courses="displayedCourses"
        :loading="loading"
        :total-count="totalCourses"
        :total-pages="totalPages"
        :current-page="currentPage"
        :page-size="itemsPerPage"
        @page-change="changePage"
        @page-size-change="changePageSize"
      />
    </div>
  </UContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { format } from 'date-fns'
import FiltersPanel from '~/components/courses/FiltersPanel.vue'
import ActiveFilters from '~/components/courses/ActiveFilters.vue'
import CourseList from '~/components/courses/CourseList.vue'
import { api } from '~/services/api'
import { useUserLanguage } from '~/composables/useUserLanguage'
import type { Course } from '~/types/models'

const { language: userLang, getLocation } = useUserLanguage()
const showLanguageAlert = ref(true)

const languageNames: Record<string, string> = {
  'en': 'English',
  'es': 'Spanish',
  'ro': 'Romanian',
  'fr': 'French',
  'de': 'German'
}

const allCourses = ref<Course[]>([])
const displayedCourses = ref<Course[]>([])
const loading = ref(true)
const totalCourses = ref(0)

const currentPage = ref(1)
const itemsPerPage = ref(6)
const totalPages = ref(1)

const searchInput = ref('')
const startDateInput = ref('')
const endDateInput = ref('')
const domainInput = ref<string>('')
const languageInput = ref<string>('')
const statusInput = ref('')
const sessionsInput = ref('')
const availabilityInput = ref('')
const minPriceInput = ref(0)
const maxPriceInput = ref(0)
const sortInput = ref('')

const searchQuery = ref('')
const selectedDateRange = ref<Date[]>([])
const selectedDomains = ref<string[]>([])
const selectedLanguages = ref<string[]>([])
const statusFilter = ref('')
const sessionsFilter = ref('')
const availabilityFilter = ref('')
const minPriceFilter = ref(0)
const maxPriceFilter = ref(0)
const sortFilter = ref('')

const sessionOptions = [
  { label: 'Short courses (< 10 sessions)', value: 'short' },
  { label: 'Medium courses (10-15 sessions)', value: 'medium' },
  { label: 'Extended courses (> 15 sessions)', value: 'extended' }
]

const availabilityOptions = [
  { label: 'Almost full (< 10 slots)', value: 'limited' },
  { label: 'Good availability (10-15 slots)', value: 'good' },
  { label: 'High availability (> 15 slots)', value: 'high' }
]

const statusOptions = [
  { label: 'All Courses', value: '' },
  { label: 'Available for Enrollment', value: 'available' },
  { label: 'Full (No Slots)', value: 'full' },
  { label: 'Already Started', value: 'started' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Few Spots Left', value: 'few-spots' }
]

const sortOptions = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Oldest first', value: 'oldest' },
  { label: 'Price: Low to High', value: 'price-low' },
  { label: 'Price: High to Low', value: 'price-high' },
  { label: 'Title A-Z', value: 'title' },
  { label: 'Most sessions', value: 'sessions' },
  { label: 'Most available', value: 'availability' }
]

function updateDateInputs(dates: { startDate: string; endDate: string }) {
  startDateInput.value = dates.startDate
  endDateInput.value = dates.endDate
  currentPage.value = 1
  fetchFilteredCourses()
}

function updateDomain(value: string) {
  domainInput.value = value
  selectedDomains.value = value ? [value] : []
  currentPage.value = 1
  fetchFilteredCourses()
}

function updateLanguage(value: string) {
  languageInput.value = value
  selectedLanguages.value = value ? [value] : []
  currentPage.value = 1
  fetchFilteredCourses()
}

function updateStatus(value: string) {
  statusInput.value = value
  statusFilter.value = value
  currentPage.value = 1
  fetchFilteredCourses()
}

function updateSessions(value: string) {
  sessionsInput.value = value
  sessionsFilter.value = value
  currentPage.value = 1
  fetchFilteredCourses()
}

function updateAvailability(value: string) {
  availabilityInput.value = value
  availabilityFilter.value = value
  currentPage.value = 1
  fetchFilteredCourses()
}

function updateSort(value: string) {
  sortInput.value = value
  sortFilter.value = value
  currentPage.value = 1
  fetchFilteredCourses()
}

function updatePriceRange(priceRange: { minPrice: number; maxPrice: number }) {
  minPriceInput.value = priceRange.minPrice
  maxPriceInput.value = priceRange.maxPrice
  minPriceFilter.value = priceRange.minPrice
  maxPriceFilter.value = priceRange.maxPrice
  currentPage.value = 1
  fetchFilteredCourses()
}

function handleSearchUpdate(value: string) {
  searchInput.value = value
  searchQuery.value = value
  currentPage.value = 1 // Reset to first page
  fetchFilteredCourses()
}

const activeFilters = computed(() => {
  const filters = []
  
  if (searchQuery.value) {
    filters.push({
      type: 'search',
      label: 'Search',
      value: searchQuery.value,
      rawValue: searchQuery.value
    })
  }
  
  if (selectedDateRange.value && selectedDateRange.value.length === 2) {
    const start = format(selectedDateRange.value[0], 'MMM d, yyyy')
    const end = format(selectedDateRange.value[1], 'MMM d, yyyy')
    filters.push({
      type: 'dateRange',
      label: 'Period',
      value: `${start} - ${end}`,
      rawValue: 'dateRange'
    })
  }
  
  selectedDomains.value.forEach(domain => {
    filters.push({
      type: 'domain',
      label: 'Domain',
      value: domain,
      rawValue: domain
    })
  })
  
  selectedLanguages.value.forEach(lang => {
    filters.push({
      type: 'language',
      label: 'Language',
      value: languageNames[lang] || lang,
      rawValue: lang
    })
  })

  if (statusFilter.value) {
    const option = statusOptions.find(opt => opt.value === statusFilter.value)
    if (option) {
      filters.push({
        type: 'status',
        label: 'Status',
        value: option.label,
        rawValue: statusFilter.value
      })
    }
  }
  
  if (sessionsFilter.value) {
    const option = sessionOptions.find(opt => opt.value === sessionsFilter.value)
    if (option) {
      filters.push({
        type: 'sessions',
        label: 'Sessions',
        value: option.label,
        rawValue: sessionsFilter.value
      })
    }
  }
  
  if (availabilityFilter.value) {
    const option = availabilityOptions.find(opt => opt.value === availabilityFilter.value)
    if (option) {
      filters.push({
        type: 'availability',
        label: 'Availability',
        value: option.label,
        rawValue: availabilityFilter.value
      })
    }
  }
  
  if (minPriceFilter.value > 0 || maxPriceFilter.value > 0) {
    const priceText = `${minPriceFilter.value} - ${maxPriceFilter.value || '∞'} RON`
    filters.push({
      type: 'price',
      label: 'Price Range',
      value: priceText,
      rawValue: 'priceRange'
    })
  }
  
  if (sortFilter.value) {
    const option = sortOptions.find(opt => opt.value === sortFilter.value)
    if (option) {
      filters.push({
        type: 'sort',
        label: 'Sort',
        value: option.label,
        rawValue: sortFilter.value
      })
    }
  }
  
  return filters
})

const domainOptions = computed(() => {
  const uniqueDomains = new Set<string>()
  allCourses.value.forEach(course => uniqueDomains.add(course.domain))
  return Array.from(uniqueDomains).map(domain => ({
    label: domain,
    value: domain
  }))
})

const languageOptions = computed(() => {
  const languages = new Set<string>()
  allCourses.value.forEach(course => languages.add(course.language))
  return Array.from(languages).map(lang => ({
    label: languageNames[lang] || lang,
    value: lang
  }))
})

async function loadAllCourses() {
  loading.value = true
  
  try {
    allCourses.value = await api.getCourses()
  } catch (error) {
    console.error('Failed to load courses:', error)
  } finally {
    loading.value = false
  }
}

async function fetchFilteredCourses() {
  loading.value = true;
  
  try {
    const apiFilters: any = {};
    
    if (searchQuery.value.trim()) {
      apiFilters.search = searchQuery.value.trim();
    }
    
    if (startDateInput.value && endDateInput.value) {
      apiFilters.startDate = startDateInput.value;
      apiFilters.endDate = endDateInput.value;
    }
    
    if (selectedDomains.value.length > 0) {
      apiFilters.domain = selectedDomains.value[0]; // API currently supports only one domain filter
    }
    
    if (selectedLanguages.value.length > 0) {
      apiFilters.language = selectedLanguages.value[0]; // API currently supports only one language filter
    }

    if (statusFilter.value) {
      apiFilters.status = statusFilter.value;
    }
    
    if (sessionsFilter.value) {
      apiFilters.sessions = sessionsFilter.value;
    }
    
    if (availabilityFilter.value) {
      apiFilters.availability = availabilityFilter.value;
    }
    
    if (minPriceFilter.value > 0) {
      apiFilters.minPrice = minPriceFilter.value;
    }
    if (maxPriceFilter.value > 0) {
      apiFilters.maxPrice = maxPriceFilter.value;
    }
    
    if (sortFilter.value) {
      apiFilters.sortBy = sortFilter.value;
    }
    
    apiFilters.page = currentPage.value;
    apiFilters.limit = itemsPerPage.value;
    
    apiFilters.preferredLanguage = userLang.value;
    
    const response = await api.getCoursesApi(apiFilters);
    
    displayedCourses.value = response.courses;
    totalCourses.value = response.total;
    totalPages.value = response.totalPages;
  } catch (error) {
    console.error('Failed to fetch filtered courses:', error);
    displayedCourses.value = [];
    totalCourses.value = 0;
    totalPages.value = 1;
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  await loadAllCourses()
  
  const route = useRoute()
  if (route.query.q) {
    searchInput.value = route.query.q as string
    searchQuery.value = route.query.q as string
  }
  
  await fetchFilteredCourses()
  
  getLocation()
})

async function applyFilters() {
  searchQuery.value = searchInput.value
  
  if (startDateInput.value && endDateInput.value) {
    const start = new Date(startDateInput.value + 'T00:00:00')
    const end = new Date(endDateInput.value + 'T23:59:59')
    
    selectedDateRange.value = [start, end]
  } else {
    selectedDateRange.value = []
  }
  
  if (domainInput.value) {
    selectedDomains.value = [domainInput.value]
  } else {
    selectedDomains.value = []
  }
  
  if (languageInput.value) {
    selectedLanguages.value = [languageInput.value]
  } else {
    selectedLanguages.value = []
  }
  
  sessionsFilter.value = sessionsInput.value
  statusFilter.value = statusInput.value
  availabilityFilter.value = availabilityInput.value
  minPriceFilter.value = minPriceInput.value
  maxPriceFilter.value = maxPriceInput.value
  sortFilter.value = sortInput.value
  
  currentPage.value = 1
  
  await fetchFilteredCourses()
}

async function changePage(page: number) {
  currentPage.value = page
  await fetchFilteredCourses()
}

async function changePageSize(size: number) {
  itemsPerPage.value = size
  currentPage.value = 1 // Reset to first page when changing page size
  await fetchFilteredCourses()
}

function clearAllInputs() {
  searchInput.value = ''
  startDateInput.value = ''
  endDateInput.value = ''
  domainInput.value = ''
  languageInput.value = ''
  statusInput.value = ''
  sessionsInput.value = ''
  availabilityInput.value = ''
  minPriceInput.value = 0
  maxPriceInput.value = 0
  sortInput.value = ''
}

async function clearAllFilters() {
  searchQuery.value = ''
  selectedDateRange.value = []
  selectedDomains.value = []
  selectedLanguages.value = []
  statusFilter.value = ''
  sessionsFilter.value = ''
  availabilityFilter.value = ''
  minPriceFilter.value = 0
  maxPriceFilter.value = 0
  sortFilter.value = ''
  
  clearAllInputs()
  
  currentPage.value = 1
  
  await fetchFilteredCourses()
}
</script>
