import type { Course, VentureResponse, RegisterResponse, LoginResponse } from '~/types/models'
import { useNotification } from '~/composables/useNotification'

const getApiUrl = () => {
  try {
    const config = useRuntimeConfig()
    return config.public.apiUrl || 'http://localhost:8111/api'
  } catch (error) {
    console.error('Error accessing runtime config:', error)
    return 'http://localhost:8111/api'
  }
}

const getAuthToken = (): string | null => {
  if (!process.client) return null
  
  const cookies = document.cookie.split(';')
  for (const cookie of cookies) {
    const parts = cookie.trim().split('=')
    if (parts.length >= 2) {
      const name = parts[0]
      const value = parts.slice(1).join('=')
      if (name === 'auth_token') {
        try {
          return decodeURIComponent(value)
        } catch {
          return value
        }
      }
    }
  }
  return null
}

const createHeaders = (contentType = 'application/json'): HeadersInit => {
  const headers: HeadersInit = { 'Content-Type': contentType }
  const token = getAuthToken()
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  return headers
}

const handleApiError = (error: any): VentureResponse<any> => {
  console.error('API error:', error)
  
  let errorMessage = 'An unexpected error occurred'
  
  if (error.message) {
    errorMessage = error.message
  } else if (typeof error === 'string') {
    errorMessage = error
  } else if (error.response?.data?.message) {
    errorMessage = error.response.data.message
  }
  
  return {
    isSuccess: false,
    data: null,
    errors: [errorMessage]
  }
}

export const api = {
    async getPopularCourses(): Promise<Course[]> {
        const response = await getAllCourses({ limit: 10 });
        if (response.isSuccess && response.data) {
            return response.data.courses;
        }
        return [];
    },
    async getCourses(): Promise<Course[]> {
        const response = await getAllCourses();
        if (response.isSuccess && response.data) {
            return response.data.courses;
        }
        return [];
    },
    async getCourse(id: string): Promise<Course|null> {
        const response = await getCourseById(id);
        if (response.isSuccess && response.data) {
            return response.data;
        }
        return null;
    },
    async getUserDashboard(): Promise<VentureResponse<any>> {
        try {
            const res = await fetch(`${getApiUrl()}/user/dashboard`, {
                method: 'GET',
                headers: createHeaders()
            })
            return res.json()
        } catch (error: any) {
            return handleApiError(error)
        }
    },
    async getUserProfile(): Promise<VentureResponse<any>> {
        try {
            const res = await fetch(`${getApiUrl()}/users/profile`, {
                method: 'GET',
                headers: createHeaders()
            })
            return res.json()
        } catch (error: any) {
            return handleApiError(error)
        }
    },
    async getUserById(id: string): Promise<any> {
        try {
            const res = await fetch(`${getApiUrl()}/users/${id}`, {
                method: 'GET',
                headers: createHeaders()
            })
            const response = await res.json()
            if (response.isSuccess && response.data && response.data.user) {
                return response.data.user
            }
            return null
        } catch (error: any) {
            console.error('Error fetching user:', error)
            return null
        }
    },
    async getCoursesApi(params = {}): Promise<{ courses: Course[], total: number, totalPages: number, currentPage: number, limit: number }> {
        const response = await getAllCourses(params);
        if (response.isSuccess && response.data) {
            return response.data;
        }
        return { courses: [], total: 0, totalPages: 1, currentPage: 1, limit: 10 };
    },
    async getCourseByIdApi(id: string): Promise<Course|null> {
        const response = await getCourseById(id);
        if (response.isSuccess && response.data) {
            return response.data;
        }
        return null;
    },
    async getProfessorCoursesApi(page = 1, limit = 10): Promise<{ courses: Course[], total: number, totalPages: number, currentPage: number, limit: number }> {
        const response = await getProfessorCourses(page, limit);
        if (response.isSuccess && response.data) {
            return response.data;
        }
        return { courses: [], total: 0, totalPages: 1, currentPage: 1, limit: 10 };
    },
    async createCourseApi(courseData: any): Promise<Course|null> {
        const response = await createCourse(courseData);
        if (response.isSuccess && response.data) {
            return response.data;
        }
        return null;
    },
    async updateCourseApi(id: string, courseData: any): Promise<Course|null> {
        const response = await updateCourse(id, courseData);
        if (response.isSuccess && response.data) {
            return response.data;
        }
        return null;
    },
    async deleteCourseApi(id: string): Promise<boolean> {
        const response = await deleteCourse(id);
        return response.isSuccess && response.data?.deleted === true;
    },
    async getRelatedCoursesApi(courseId: string, limit = 3): Promise<Course[]> {
        const response = await getRelatedCourses(courseId, limit);
        if (response.isSuccess && response.data) {
            return response.data;
        }
        return [];
    }
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  role: 'student' | 'professor';
  preferredLanguage?: string;
  profileImage?: string;
}): Promise<VentureResponse<RegisterResponse>> {
  try {
    const res = await fetch(`${getApiUrl()}/auth/register`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(payload),
    });
    
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ message: `HTTP ${res.status}: ${res.statusText}` }));
      return {
        isSuccess: false,
        data: null,
        errors: [errorData.message || errorData.errors?.[0] || `Registration failed with status ${res.status}`]
      };
    }
    
    return res.json();
  } catch (error: any) {
    return handleApiError(error)
  }
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<VentureResponse<LoginResponse>> {
  try {
    const res = await fetch(`${getApiUrl()}/auth/login`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(payload),
    });
    
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ message: `HTTP ${res.status}: ${res.statusText}` }));
      return {
        isSuccess: false,
        data: null,
        errors: [errorData.message || errorData.errors?.[0] || `Login failed with status ${res.status}`]
      };
    }
    
    return res.json();
  } catch (error: any) {
    return handleApiError(error)
  }
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<VentureResponse<boolean>> {
  try {
    const token = getAuthToken();
    
    if (!token) {
      return {
        isSuccess: false,
        data: null,
        errors: ['You are not logged in. Please log in to change your password.']
      };
    }
    
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    const res = await fetch(`${getApiUrl()}/auth/change-password`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      credentials: 'include' // Include cookies in the request
    });
    
    const data = await res.json();
    
    return data;
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function sendChatMessage(payload: {
  message: string;
  conversationHistory?: any[];
}): Promise<VentureResponse<{ message: string; timestamp: Date; conversationId?: string }>> {
  try {
    const res = await fetch(`${getApiUrl()}/chatbot/message`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(payload),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function getChatSuggestions(): Promise<VentureResponse<{ suggestions: string[] }>> {
  try {
    const res = await fetch(`${getApiUrl()}/chatbot/suggestions`, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function getAllCourses(params = {}): Promise<VentureResponse<any>> {
  try {
    const queryParams = new URLSearchParams();
    
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    }
    
    const queryString = queryParams.toString();
    const url = `${getApiUrl()}/courses${queryString ? `?${queryString}` : ''}`;
    
    const res = await fetch(url, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export const getCourses = getAllCourses;

export async function getCourseById(id: string): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/courses/${id}`, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function getProfessorCourses(page = 1, limit = 10): Promise<VentureResponse<any>> {
  try {
    const url = `${getApiUrl()}/courses/professor/dashboard?page=${page}&limit=${limit}`;
    
    const res = await fetch(url, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function createCourse(courseData: any): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/courses`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify(courseData),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function updateCourse(id: string, courseData: any): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/courses/${id}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify(courseData),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function deleteCourse(id: string): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/courses/${id}`, {
      method: 'DELETE',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function enrollInCourse(courseId: string): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/enrollments`, {
      method: 'POST',
      headers: createHeaders(),
      body: JSON.stringify({ courseId }),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function getStudentEnrollments(): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/enrollments/student`, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function getUpcomingSessions(): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/enrollments/student/upcoming-sessions`, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function unenrollFromCourse(courseId: string): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/enrollments/${courseId}`, {
      method: 'DELETE',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function checkCourseAvailability(courseId: string): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/enrollments/availability/${courseId}`, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function updateEnrollmentProgress(courseId: string, progress: number): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/enrollments/progress/${courseId}`, {
      method: 'PUT',
      headers: createHeaders(),
      body: JSON.stringify({ progress }),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function getRelatedCourses(courseId: string, limit = 3): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/courses/${courseId}/related?limit=${limit}`, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function getCourseEnrollmentStatistics(courseId: string): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/enrollments/professor/statistics/${courseId}`, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function getCourseEnrollmentCalendar(courseId: string): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/enrollments/professor/calendar/${courseId}`, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}

export async function getProfessorEnrollmentOverview(): Promise<VentureResponse<any>> {
  try {
    const res = await fetch(`${getApiUrl()}/enrollments/professor/overview`, {
      method: 'GET',
      headers: createHeaders(),
      credentials: 'include'
    });
    return res.json();
  } catch (error: any) {
    return handleApiError(error);
  }
}
