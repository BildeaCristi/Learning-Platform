<template>
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <div class="w-10 h-10 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center">
          <UIcon name="i-heroicons-chart-bar" class="w-5 h-5 text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">{{ title }}</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400">{{ subtitle }}</p>
        </div>
      </div>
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

    <div v-if="loading" class="flex justify-center py-12">
      <div class="text-center">
        <UIcon name="i-heroicons-arrow-path" class="animate-spin h-8 w-8 text-primary-500 mx-auto mb-2" />
        <p class="text-sm text-gray-600 dark:text-gray-400">Loading chart data...</p>
      </div>
    </div>

    <div v-else-if="error" class="text-center py-12">
      <div class="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
        <UIcon name="i-heroicons-exclamation-triangle" class="w-8 h-8 text-red-600 dark:text-red-400" />
      </div>
      <h4 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Failed to load chart</h4>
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

    <div v-else-if="!data || data.length === 0" class="text-center py-12">
      <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
        <UIcon name="i-heroicons-chart-bar" class="w-8 h-8 text-gray-400" />
      </div>
      <h4 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No data available</h4>
      <p class="text-sm text-gray-600 dark:text-gray-400">No enrollment data to display for this period.</p>
    </div>

    <div v-else class="space-y-6">
      <!-- Chart Container -->
      <div class="relative h-80">
        <canvas ref="chartCanvas"></canvas>
      </div>

      <!-- Statistics Summary -->
      <div v-if="showSummary" class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
        <div class="text-center">
          <p class="text-2xl font-bold text-primary-600 dark:text-primary-400">{{ totalEnrollments }}</p>
          <p class="text-sm text-gray-600 dark:text-gray-400">Total Enrollments</p>
        </div>
        <div class="text-center">
          <p class="text-2xl font-bold text-green-600 dark:text-green-400">{{ formatCurrency(totalRevenue) }}</p>
          <p class="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
        </div>
        <div class="text-center">
          <p class="text-2xl font-bold text-blue-600 dark:text-blue-400">{{ averageEnrollments.toFixed(1) }}</p>
          <p class="text-sm text-gray-600 dark:text-gray-400">Avg. per Month</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Chart, registerables } from 'chart.js'
import { ref, onMounted, watch, nextTick, computed } from 'vue'

Chart.register(...registerables)

interface ChartData {
  month: string
  count: number
  revenue: number
}

interface Props {
  title: string
  subtitle?: string
  data: ChartData[]
  loading?: boolean
  error?: string
  showRefresh?: boolean
  isRefreshing?: boolean
  showSummary?: boolean
  chartType?: 'bar' | 'line'
  showRevenue?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  subtitle: '',
  loading: false,
  error: '',
  showRefresh: true,
  isRefreshing: false,
  showSummary: true,
  chartType: 'bar',
  showRevenue: true
})

const emit = defineEmits<{
  refresh: []
}>()

const chartCanvas = ref<HTMLCanvasElement>()
let chartInstance: Chart | null = null

const totalEnrollments = computed(() => 
  props.data?.reduce((sum, item) => sum + item.count, 0) || 0
)

const totalRevenue = computed(() => 
  props.data?.reduce((sum, item) => sum + item.revenue, 0) || 0
)

const averageEnrollments = computed(() => 
  props.data?.length > 0 ? totalEnrollments.value / props.data.length : 0
)

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency: 'RON'
  }).format(amount)
}

const formatMonth = (monthStr: string) => {
  const [year, month] = monthStr.split('-')
  const date = new Date(parseInt(year), parseInt(month) - 1)
  return date.toLocaleDateString('ro-RO', { 
    year: 'numeric', 
    month: 'short' 
  })
}

const createChart = async () => {
  console.log('Creating chart with data:', props.data)
  
  if (!process.client) {
    console.log('Not on client side, skipping chart creation')
    return
  }

  if (!chartCanvas.value) {
    console.log('Chart canvas not available')
    return
  }

  if (!props.data?.length) {
    console.log('No data available for chart')
    return
  }

  if (chartInstance) {
    console.log('Destroying existing chart')
    chartInstance.destroy()
    chartInstance = null
  }

  await nextTick()

  const ctx = chartCanvas.value.getContext('2d')
  if (!ctx) {
    console.log('Could not get canvas context')
    return
  }

  console.log('Creating chart with canvas context')

  const labels = props.data.map(item => formatMonth(item.month))
  const enrollmentData = props.data.map(item => item.count)
  const revenueData = props.data.map(item => item.revenue)

  console.log('Chart labels:', labels)
  console.log('Enrollment data:', enrollmentData)
  console.log('Revenue data:', revenueData)

  const datasets = [
    {
      label: 'Enrollments',
      data: enrollmentData,
      backgroundColor: 'rgba(59, 130, 246, 0.8)',
      borderColor: 'rgba(59, 130, 246, 1)',
      borderWidth: 2,
      borderRadius: props.chartType === 'bar' ? 6 : 0,
      yAxisID: 'y'
    }
  ]

  if (props.showRevenue) {
    datasets.push({
      label: 'Revenue (RON)',
      data: revenueData,
      backgroundColor: 'rgba(16, 185, 129, 0.8)',
      borderColor: 'rgba(16, 185, 129, 1)',
      borderWidth: 2,
      borderRadius: props.chartType === 'bar' ? 6 : 0,
      yAxisID: 'y1'
    })
  }

  try {
    chartInstance = new Chart(ctx, {
      type: props.chartType,
      data: {
        labels,
        datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              usePointStyle: true,
              padding: 20,
              color: '#6B7280'
            }
          },
          tooltip: {
            backgroundColor: 'rgba(17, 24, 39, 0.95)',
            titleColor: '#F9FAFB',
            bodyColor: '#F9FAFB',
            borderColor: '#374151',
            borderWidth: 1,
            cornerRadius: 8,
            callbacks: {
              label: function(context) {
                if (context.datasetIndex === 0) {
                  return `Enrollments: ${context.parsed.y}`
                } else {
                  return `Revenue: ${formatCurrency(context.parsed.y)}`
                }
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#6B7280'
            }
          },
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            beginAtZero: true,
            grid: {
              color: 'rgba(107, 114, 128, 0.1)'
            },
            ticks: {
              color: '#6B7280',
              callback: function(value) {
                return Number.isInteger(value) ? value : ''
              }
            },
            title: {
              display: true,
              text: 'Number of Enrollments',
              color: '#6B7280'
            }
          },
          ...(props.showRevenue && {
            y1: {
              type: 'linear',
              display: true,
              position: 'right',
              beginAtZero: true,
              grid: {
                drawOnChartArea: false,
              },
              ticks: {
                color: '#6B7280',
                callback: function(value) {
                  return formatCurrency(value as number)
                }
              },
              title: {
                display: true,
                text: 'Revenue (RON)',
                color: '#6B7280'
              }
            }
          })
        }
      }
    })
    
    console.log('Chart created successfully:', chartInstance)
  } catch (error) {
    console.error('Error creating chart:', error)
  }
}

watch(() => props.data, (newData) => {
  console.log('Data changed, recreating chart:', newData)
  createChart()
}, { deep: true })

watch(() => props.chartType, () => {
  console.log('Chart type changed, recreating chart')
  createChart()
})

watch(() => props.showRevenue, () => {
  console.log('Show revenue changed, recreating chart')
  createChart()
})

onMounted(() => {
  console.log('Chart component mounted')
  if (process.client) {
    console.log('On client side, creating chart')
    createChart()
  }
})
</script> 
