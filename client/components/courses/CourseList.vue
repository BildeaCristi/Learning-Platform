<template>
  <div>
    <!-- Loading State -->
    <div v-if="loading" class="py-12 flex justify-center">
      <UIcon name="i-heroicons-arrow-path" class="animate-spin h-8 w-8 text-primary-500" />
    </div>

    <!-- Course Results -->
    <div v-else>
      <div class="mb-4">
        <h2 class="text-lg md:text-xl font-semibold">
          Available Courses <span class="text-gray-500">({{ totalCount }})</span>
        </h2>
      </div>

      <!-- Course Cards -->
      <div v-if="courses.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <CourseCard 
          v-for="course in courses" 
          :key="course._id" 
          :course="course"
        />
      </div>
      
      <!-- No Results -->
      <UAlert 
        v-else 
        icon="i-heroicons-exclamation-triangle" 
        color="yellow" 
        title="No courses found"
        class="mt-6"
      >
        <p>No courses match your selected filters. Try adjusting your search criteria.</p>
      </UAlert>

      <!-- Pagination -->
      <Pagination
        :current-page="currentPage"
        :total-pages="totalPages"
        :total="totalCount"
        :page-size="pageSize"
        @page-change="changePage"
        @page-size-change="changePageSize"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import CourseCard from '~/components/courses/CourseCard.vue'
import Pagination from '~/components/common/Pagination.vue'
import type { Course } from '~/types/models'

const props = defineProps({
  courses: {
    type: Array as () => Course[],
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  totalCount: {
    type: Number,
    required: true
  },
  totalPages: {
    type: Number,
    required: true
  },
  currentPage: {
    type: Number,
    default: 1
  },
  pageSize: {
    type: Number,
    default: 10
  }
})

const emit = defineEmits(['page-change', 'page-size-change'])

const currentPageValue = ref(props.currentPage)

watch(() => props.currentPage, (newValue) => {
  currentPageValue.value = newValue
})

function changePage(page: number) {
  emit('page-change', page)
}

function changePageSize(size: number) {
  emit('page-size-change', size)
}
</script> 
