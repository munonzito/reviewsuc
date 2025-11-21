import { Timestamp } from 'firebase-admin/firestore'

export interface Course {
  id: string                    // Auto-generated Firestore ID
  code: string                  // e.g., "IIC2233"
  name: string                  // e.g., "Programación Avanzada"
  department: string            // e.g., "Computación"
  credits?: number
  averageRating: number         // Calculated from reviews (0-5)
  totalReviews: number          // Count of reviews
  professors: string[]          // Array of professor names
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface CourseListResponse {
  success: boolean
  courses: Course[]
  count: number
}

export interface CourseDetailResponse {
  success: boolean
  course: Course
}
