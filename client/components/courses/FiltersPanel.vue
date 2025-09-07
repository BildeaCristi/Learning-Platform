<template>
  <div class="bg-white dark:bg-gray-800 p-4 md:p-6 rounded-lg shadow">
    <!-- Search Bar -->
    <SearchBar
      :initial-value="searchQuery"
      @search="updateSearch"
    />

    <!-- Filters Section -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6">
      <!-- Date Range Filter -->
      <DateRangeFilter
        :initial-start-date="startDate"
        :initial-end-date="endDate"
        @update:dates="updateDateRange"
        @clear="clearDateRange"
      />

      <!-- Domain Filter -->
      <SelectFilter
        label="Domains of Interest"
        :options="domainOptions"
        placeholder="Select domain"
        :initial-value="domainFilter"
        @update:value="updateDomain"
      />

      <!-- Language Filter -->
      <SelectFilter
        label="Languages"
        :options="languageOptions"
        placeholder="Select language"
        :initial-value="languageFilter"
        @update:value="updateLanguage"
      />

      <!-- Status Filter -->
      <SelectFilter
        label="Enrollment Status"
        :options="statusOptions"
        placeholder="All courses"
        :initial-value="statusFilter"
        @update:value="updateStatus"
      />

      <!-- Sessions Filter -->
      <SelectFilter
        label="Number of Sessions"
        :options="sessionOptions"
        placeholder="Any number"
        :initial-value="sessionsFilter"
        @update:value="updateSessions"
      />

      <!-- Availability Filter -->
      <SelectFilter
        label="Available Slots"
        :options="availabilityOptions"
        placeholder="Any availability"
        :initial-value="availabilityFilter"
        @update:value="updateAvailability"
      />

      <!-- Price Range Filter -->
      <PriceRangeFilter
        :initial-min-price="minPrice"
        :initial-max-price="maxPrice"
        @update:price-range="updatePriceRange"
        @clear="clearPriceRange"
      />

      <!-- Sort Filter -->
      <SelectFilter
        label="Sort By"
        :options="sortOptions"
        placeholder="Sort by..."
        :initial-value="sortFilter"
        @update:value="updateSort"
      />
    </div>

    <!-- Real-time filtering - no apply button needed -->
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import SearchBar from './SearchBar.vue'
import DateRangeFilter from './DateRangeFilter.vue'
import SelectFilter from './SelectFilter.vue'
import PriceRangeFilter from './PriceRangeFilter.vue'

const props = defineProps({
  searchQuery: {
    type: String,
    default: ''
  },
  startDate: {
    type: String,
    default: ''
  },
  endDate: {
    type: String,
    default: ''
  },
  domainFilter: {
    type: String,
    default: ''
  },
  languageFilter: {
    type: String,
    default: ''
  },
  statusFilter: {
    type: String,
    default: ''
  },
  sessionsFilter: {
    type: String,
    default: ''
  },
  availabilityFilter: {
    type: String,
    default: ''
  },
  minPrice: {
    type: Number,
    default: 0
  },
  maxPrice: {
    type: Number,
    default: 0
  },
  sortFilter: {
    type: String,
    default: ''
  },
  domainOptions: {
    type: Array,
    required: true
  },
  languageOptions: {
    type: Array,
    required: true
  },
  statusOptions: {
    type: Array,
    required: true
  },
  sessionOptions: {
    type: Array,
    required: true
  },
  availabilityOptions: {
    type: Array,
    required: true
  },
  sortOptions: {
    type: Array,
    required: true
  }
})

const emit = defineEmits([
  'update:search',
  'update:dates',
  'update:domain',
  'update:language',
  'update:status',
  'update:sessions',
  'update:availability',
  'update:price-range',
  'update:sort'
])

function updateSearch(value: string) {
  emit('update:search', value)
}

function updateDateRange(dates: { startDate: string; endDate: string }) {
  emit('update:dates', dates)
}

function clearDateRange() {
  emit('update:dates', { startDate: '', endDate: '' })
}

function updateDomain(value: string) {
  emit('update:domain', value)
}

function updateLanguage(value: string) {
  emit('update:language', value)
}

function updateStatus(value: string) {
  emit('update:status', value)
}

function updateSessions(value: string) {
  emit('update:sessions', value)
}

function updateAvailability(value: string) {
  emit('update:availability', value)
}

function updatePriceRange(priceRange: { minPrice: number; maxPrice: number }) {
  emit('update:price-range', priceRange)
}

function clearPriceRange() {
  emit('update:price-range', { minPrice: 0, maxPrice: 0 })
}

function updateSort(value: string) {
  emit('update:sort', value)
}
</script> 
