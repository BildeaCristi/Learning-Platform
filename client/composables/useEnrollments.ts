import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useNotification } from './useNotification'
import { 
  enrollInCourse, 
  unenrollFromCourse, 
  getStudentEnrollments, 
  getUpcomingSessions,
  checkCourseAvailability,
  updateEnrollmentProgress 
} from '~/services/api'

export function useEnrollments() {
  const { showSuccess, showError, showApiErrors } = useNotification()
  const queryClient = useQueryClient()

  const {
    data: enrollments,
    isLoading: isLoadingEnrollments,
    refetch: refetchEnrollments
  } = useQuery({
    queryKey: ['student-enrollments'],
    queryFn: async () => {
      const response = await getStudentEnrollments()
      if (!response.isSuccess) {
        throw new Error(response.errors?.[0] || 'Failed to fetch enrollments')
      }
      return response.data
    }
  })

  const {
    data: upcomingSessions,
    isLoading: isLoadingUpcomingSessions,
    refetch: refetchUpcomingSessions
  } = useQuery({
    queryKey: ['upcoming-sessions'],
    queryFn: async () => {
      const response = await getUpcomingSessions()
      if (!response.isSuccess) {
        throw new Error(response.errors?.[0] || 'Failed to fetch upcoming sessions')
      }
      return response.data
    }
  })

  const enrollMutation = useMutation({
    mutationFn: async (courseId: string) => {
      const response = await enrollInCourse(courseId)
      return response
    },
    onSuccess: (data, courseId) => {
      if (!data.isSuccess) {
        showApiErrors(data, 'Failed to enroll in course')
        return
      }

      if (!data.data) {
        showError('Enrollment failed - no data received')
        return
      }

      showSuccess('Successfully enrolled in the course!')
      
      queryClient.invalidateQueries({ queryKey: ['student-enrollments'] })
      queryClient.invalidateQueries({ queryKey: ['upcoming-sessions'] })
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['course-availability', courseId] })
    },
    onError: (error: any) => {
      showError(error?.message || 'Failed to enroll in course')
    }
  })

  const unenrollMutation = useMutation({
    mutationFn: async (courseId: string) => {
      const response = await unenrollFromCourse(courseId)
      return response
    },
    onSuccess: (data, courseId) => {
      if (!data.isSuccess) {
        showApiErrors(data, 'Failed to unenroll from course')
        return
      }

      if (!data.data) {
        showError('Unenrollment failed - no data received')
        return
      }

      showSuccess('Successfully unenrolled from the course')
      
      queryClient.invalidateQueries({ queryKey: ['student-enrollments'] })
      queryClient.invalidateQueries({ queryKey: ['upcoming-sessions'] })
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['course-availability', courseId] })
    },
    onError: (error: any) => {
      showError(error?.message || 'Failed to unenroll from course')
    }
  })

  const updateProgressMutation = useMutation({
    mutationFn: async ({ courseId, progress }: { courseId: string, progress: number }) => {
      const response = await updateEnrollmentProgress(courseId, progress)
      return response
    },
    onSuccess: (data) => {
      if (!data.isSuccess) {
        showApiErrors(data, 'Failed to update progress')
        return
      }

      showSuccess('Progress updated successfully')
      
      queryClient.invalidateQueries({ queryKey: ['student-enrollments'] })
      queryClient.invalidateQueries({ queryKey: ['upcoming-sessions'] })
    },
    onError: (error: any) => {
      showError(error?.message || 'Failed to update progress')
    }
  })

  const checkAvailability = async (courseId: string) => {
    try {
      const response = await checkCourseAvailability(courseId)
      if (!response.isSuccess) {
        showApiErrors(response, 'Failed to check availability')
        return null
      }
      return response.data
    } catch (error: any) {
      showError(error?.message || 'Failed to check course availability')
      return null
    }
  }

  return {
    enrollments,
    isLoadingEnrollments,
    refetchEnrollments,
    upcomingSessions,
    isLoadingUpcomingSessions,
    refetchUpcomingSessions,

    enroll: enrollMutation.mutate,
    unenroll: unenrollMutation.mutate,
    updateProgress: updateProgressMutation.mutate,

    isEnrolling: enrollMutation.isPending,
    isUnenrolling: unenrollMutation.isPending,
    isUpdatingProgress: updateProgressMutation.isPending,

    checkAvailability
  }
} 
