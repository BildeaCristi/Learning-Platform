import { ref, computed } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useNotification } from './useNotification'
import { useAuth } from './useAuth'
import { useUserLanguage } from './useUserLanguage'
import type { Course } from '~/types/models'
import { api, getAllCourses, getProfessorCourses, createCourse, updateCourse, deleteCourse } from '~/services/api'

export function useCourses(initialFilters = {}) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const { showSuccess, showError } = useNotification()
  const { user } = useAuth()
  const { language: userLang } = useUserLanguage()
  const queryClient = useQueryClient()

  const currentPage = ref(1)
  const itemsPerPage = ref(10)
  const filters = ref({ ...initialFilters })
  const totalPages = ref(1)
  const totalItems = ref(0)

  const useApi = true

  const buildFilterParams = () => {
    const params: any = {
      page: currentPage.value,
      limit: itemsPerPage.value,
      preferredLanguage: userLang.value
    }

    Object.entries(filters.value).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params[key] = value
      }
    })

    return params
  }

  const {
    data: allCourses,
    isLoading: isLoadingCourses,
    refetch: refetchCourses
  } = useQuery({
    queryKey: ['courses', filters, currentPage, itemsPerPage, userLang],
    queryFn: async () => {
      try {
        loading.value = true
        error.value = null

        const params = buildFilterParams()
        const response = await getAllCourses(params)
        
        if (!response.isSuccess) {
          throw new Error(response.errors?.[0] || 'Failed to fetch courses')
        }
        
        totalPages.value = response.data.totalPages || 1
        totalItems.value = response.data.total || 0
        return response.data.courses || []
      } catch (err: any) {
        error.value = err.message || 'Failed to fetch courses'
        return []
      } finally {
        loading.value = false
      }
    }
  })

  const {
    data: professorCourses,
    isLoading: isLoadingProfessorCourses,
    refetch: refetchProfessorCourses
  } = useQuery({
    queryKey: ['professor-courses', currentPage, itemsPerPage],
    queryFn: async () => {
      if (!user.value || user.value.role !== 'professor') {
        return []
      }

      try {
        loading.value = true
        error.value = null

        const response = await getProfessorCourses(currentPage.value, itemsPerPage.value)
        if (!response.isSuccess) {
          throw new Error(response.errors?.[0] || 'Failed to fetch your courses')
        }

        totalPages.value = response.data.totalPages || 1
        totalItems.value = response.data.total || 0
        return response.data.courses || []
      } catch (err: any) {
        error.value = err.message || 'Failed to fetch your courses'
        return []
      } finally {
        loading.value = false
      }
    },
    enabled: computed(() => !!user.value && user.value.role === 'professor')
  })

  const setPage = (page: number) => {
    currentPage.value = page
    refetchCourses()
  }

  const setPageSize = (size: number) => {
    itemsPerPage.value = size
    currentPage.value = 1 // Reset to first page when changing page size
    refetchCourses()
  }

  const setFilters = (newFilters: any) => {
    filters.value = { ...newFilters }
    currentPage.value = 1
    refetchCourses()
  }

  const updateFilter = (key: string, value: any) => {
    filters.value = { ...filters.value, [key]: value }
    currentPage.value = 1
    refetchCourses()
  }

  const clearFilters = () => {
    filters.value = {}
    currentPage.value = 1
    refetchCourses()
  }

  const createCourseMutation = useMutation({
    mutationFn: async (courseData: Partial<Course>) => {
      try {
        loading.value = true
        error.value = null

        const response = await createCourse(courseData)
        if (!response.isSuccess) {
          throw new Error(response.errors?.[0] || 'Failed to create course')
        }
        return response.data
      } catch (err: any) {
        error.value = err.message || 'Failed to create course'
        throw error.value
      } finally {
        loading.value = false
      }
    },
    onSuccess: () => {
      showSuccess('Course created successfully')
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['professor-courses'] })
    },
    onError: (err: any) => {
      showError(err.message || 'Failed to create course')
    }
  })

  const updateCourseMutation = useMutation({
    mutationFn: async ({ id, courseData }: { id: string, courseData: Partial<Course> }) => {
      try {
        loading.value = true
        error.value = null

        const response = await updateCourse(id, courseData)
        if (!response.isSuccess) {
          throw new Error(response.errors?.[0] || 'Failed to update course')
        }
        return response.data
      } catch (err: any) {
        error.value = err.message || 'Failed to update course'
        throw error.value
      } finally {
        loading.value = false
      }
    },
    onSuccess: () => {
      showSuccess('Course updated successfully')
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['professor-courses'] })
    },
    onError: (err: any) => {
      showError(err.message || 'Failed to update course')
    }
  })

  const deleteCourseMutation = useMutation({
    mutationFn: async (id: string) => {
      try {
        loading.value = true
        error.value = null

        const response = await deleteCourse(id)
        if (!response.isSuccess) {
          throw new Error(response.errors?.[0] || 'Failed to delete course')
        }
        return response.data
      } catch (err: any) {
        error.value = err.message || 'Failed to delete course'
        throw error.value
      } finally {
        loading.value = false
      }
    },
    onSuccess: () => {
      showSuccess('Course deleted successfully')
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['professor-courses'] })
    },
    onError: (err: any) => {
      showError(err.message || 'Failed to delete course')
    }
  })

  return {
    allCourses,
    professorCourses,
    isLoadingCourses,
    isLoadingProfessorCourses,
    refetchCourses,
    refetchProfessorCourses,

    currentPage,
    itemsPerPage,
    totalPages,
    totalItems,
    setPage,
    setPageSize,

    filters,
    setFilters,
    updateFilter,
    clearFilters,

    createCourse: createCourseMutation.mutate,
    updateCourse: updateCourseMutation.mutate,
    deleteCourse: deleteCourseMutation.mutate,

    isCreating: createCourseMutation.isPending,
    isUpdating: updateCourseMutation.isPending,
    isDeleting: deleteCourseMutation.isPending,

    loading,
    error
  }
} 
