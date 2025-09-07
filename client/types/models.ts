export interface User {
    _id: string
    name: string
    email: string
    password: string
    role: 'student' | 'professor'
    preferredLanguage: string
    profileImage?: string
    enrolledCourses: string[]
    createdCourses: string[]
}

export interface Lesson {
    title: string
    duration: string
}

export interface Module {
    title: string
    lessons: Lesson[]
}

export interface Course {
    _id: string
    title: string
    description: string
    domain: string
    startDate: string    // "YYYY-MM-DD"
    endDate: string
    sessions: number
    cost: number
    priceUnit?: string
    image?: string
    availableSlots: number
    language: string     // two-letter code
    professorId: string
    studentsEnrolled: string[]
    modules?: Module[]
    isActive?: boolean
    availability?: {
        isAvailable: boolean
        availableSlots: number
        currentEnrollments: number
        isAlreadyEnrolled: boolean
        hasStarted: boolean
        reason?: string
    }
}

export interface Enrollment {
    _id: string
    studentId: string
    courseId: string
    enrollmentDate: string
}


export interface VentureResponse<T = unknown> {
  isSuccess: boolean;
  data: T | null;
  errors: string[] | null;
}

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'professor';
  preferredLanguage?: string;
  profileImage?: string;
  enrolledCourses?: string[];
  createdCourses?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RegisterResponse {
  user: AuthUser;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}
