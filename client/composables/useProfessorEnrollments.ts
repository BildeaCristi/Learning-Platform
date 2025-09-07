import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { getCourseEnrollmentStatistics, getCourseEnrollmentCalendar, getProfessorEnrollmentOverview } from '~/services/api'
import { useNotification } from './useNotification'

export function useProfessorEnrollments() {
  const { showError, showSuccess } = useNotification()
  const queryClient = useQueryClient()

  const useCourseStatistics = (courseId: string) => {
    return useQuery({
      queryKey: ['course-statistics', courseId],
      queryFn: async () => {
        const response = await getCourseEnrollmentStatistics(courseId)
        if (!response.isSuccess) {
          throw new Error(response.errors?.[0] || 'Failed to fetch course statistics')
        }
        return response.data
      },
      enabled: !!courseId,
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 2
    })
  }

  const useCourseCalendar = (courseId: string) => {
    return useQuery({
      queryKey: ['course-calendar', courseId],
      queryFn: async () => {
        const response = await getCourseEnrollmentCalendar(courseId)
        if (!response.isSuccess) {
          throw new Error(response.errors?.[0] || 'Failed to fetch course calendar')
        }
        return response.data
      },
      enabled: !!courseId,
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 2
    })
  }

  const useProfessorOverview = () => {
    return useQuery({
      queryKey: ['professor-enrollment-overview'],
      queryFn: async () => {
        const response = await getProfessorEnrollmentOverview()
        if (!response.isSuccess) {
          throw new Error(response.errors?.[0] || 'Failed to fetch professor overview')
        }
        return response.data
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 2
    })
  }

  const useRefreshCourseData = () => {
    return useMutation({
      mutationFn: async (courseId: string) => {
        await queryClient.invalidateQueries({ queryKey: ['course-statistics', courseId] })
        await queryClient.invalidateQueries({ queryKey: ['course-calendar', courseId] })
        await queryClient.invalidateQueries({ queryKey: ['professor-enrollment-overview'] })
        return true
      },
      onSuccess: () => {
        showSuccess('Course data refreshed successfully')
      },
      onError: (error: any) => {
        showError(error?.message || 'Failed to refresh course data')
      }
    })
  }

  const useRefreshAllData = () => {
    return useMutation({
      mutationFn: async () => {
        await queryClient.invalidateQueries({ queryKey: ['course-statistics'] })
        await queryClient.invalidateQueries({ queryKey: ['course-calendar'] })
        await queryClient.invalidateQueries({ queryKey: ['professor-enrollment-overview'] })
        return true
      },
      onSuccess: () => {
        showSuccess('All enrollment data refreshed successfully')
      },
      onError: (error: any) => {
        showError(error?.message || 'Failed to refresh enrollment data')
      }
    })
  }

  return {
    useCourseStatistics,
    useCourseCalendar,
    useProfessorOverview,
    useRefreshCourseData,
    useRefreshAllData
  }
} 
