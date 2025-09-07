<template>
  <div v-if="totalPages > 1" class="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
    <!-- Results info -->
    <div class="text-sm text-gray-600 dark:text-gray-300">
      Showing {{ startItem }} to {{ endItem }} of {{ total }} results
    </div>
    
    <!-- Pagination controls -->
    <div class="flex items-center gap-2">
      <!-- Previous button -->
      <UButton
        :disabled="currentPage <= 1"
        variant="outline"
        color="gray"
        size="sm"
        icon="i-heroicons-chevron-left"
        @click="changePage(currentPage - 1)"
      >
        Previous
      </UButton>
      
      <!-- Page numbers -->
      <div class="flex items-center gap-1">
        <!-- First page -->
        <UButton
          v-if="showFirstPage"
          :variant="currentPage === 1 ? 'solid' : 'outline'"
          :color="currentPage === 1 ? 'primary' : 'gray'"
          size="sm"
          @click="changePage(1)"
        >
          1
        </UButton>
        
        <!-- First ellipsis -->
        <span v-if="showFirstEllipsis" class="px-2 text-gray-400">...</span>
        
        <!-- Visible page numbers -->
        <UButton
          v-for="page in visiblePages"
          :key="page"
          :variant="currentPage === page ? 'solid' : 'outline'"
          :color="currentPage === page ? 'primary' : 'gray'"
          size="sm"
          @click="changePage(page)"
        >
          {{ page }}
        </UButton>
        
        <!-- Last ellipsis -->
        <span v-if="showLastEllipsis" class="px-2 text-gray-400">...</span>
        
        <!-- Last page -->
        <UButton
          v-if="showLastPage"
          :variant="currentPage === totalPages ? 'solid' : 'outline'"
          :color="currentPage === totalPages ? 'primary' : 'gray'"
          size="sm"
          @click="changePage(totalPages)"
        >
          {{ totalPages }}
        </UButton>
      </div>
      
      <!-- Next button -->
      <UButton
        :disabled="currentPage >= totalPages"
        variant="outline"
        color="gray"
        size="sm"
        icon="i-heroicons-chevron-right"
        @click="changePage(currentPage + 1)"
      >
        Next
      </UButton>
    </div>
    
    <!-- Items per page selector -->
    <div class="flex items-center gap-2 text-sm">
      <span class="text-gray-600 dark:text-gray-300">Show:</span>
      <USelect
        v-model="selectedPageSize"
        :options="pageSizeOptions"
        size="sm"
        class="w-20"
        @update:model-value="changePageSize"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps({
  currentPage: {
    type: Number,
    required: true
  },
  totalPages: {
    type: Number,
    required: true
  },
  total: {
    type: Number,
    required: true
  },
  pageSize: {
    type: Number,
    default: 10
  },
  maxVisiblePages: {
    type: Number,
    default: 5
  }
})

const emit = defineEmits(['page-change', 'page-size-change'])

const selectedPageSize = ref(props.pageSize)

const pageSizeOptions = [
  { label: '5', value: 5 },
  { label: '10', value: 10 },
  { label: '20', value: 20 },
  { label: '50', value: 50 }
]

const startItem = computed(() => {
  return (props.currentPage - 1) * props.pageSize + 1
})

const endItem = computed(() => {
  return Math.min(props.currentPage * props.pageSize, props.total)
})

const visiblePages = computed(() => {
  const pages = []
  const maxVisible = props.maxVisiblePages
  const current = props.currentPage
  const total = props.totalPages
  
  if (total <= maxVisible) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    let start = Math.max(1, current - Math.floor(maxVisible / 2))
    let end = Math.min(total, start + maxVisible - 1)
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1)
    }
    
    if (start === 1) start = 2
    if (end === total) end = total - 1
    
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
  }
  
  return pages
})

const showFirstPage = computed(() => {
  return props.totalPages > 1 && !visiblePages.value.includes(1)
})

const showLastPage = computed(() => {
  return props.totalPages > 1 && !visiblePages.value.includes(props.totalPages)
})

const showFirstEllipsis = computed(() => {
  return showFirstPage.value && visiblePages.value.length > 0 && visiblePages.value[0] > 2
})

const showLastEllipsis = computed(() => {
  return showLastPage.value && visiblePages.value.length > 0 && visiblePages.value[visiblePages.value.length - 1] < props.totalPages - 1
})

watch(() => props.pageSize, (newSize) => {
  selectedPageSize.value = newSize
})

function changePage(page: number) {
  if (page >= 1 && page <= props.totalPages && page !== props.currentPage) {
    emit('page-change', page)
  }
}

function changePageSize(newSize: number) {
  emit('page-size-change', newSize)
}
</script> 
