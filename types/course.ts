import { Timestamp } from 'firebase-admin/firestore'

export interface Course {
  id: string                    // Auto-generated Firestore ID
  code: string                  // e.g., "IIC2233"
  name: string                  // e.g., "Programación Avanzada"
  department: string            // e.g., "Computación"
  credits?: number
  // Separate average scores for each rating category (0-5)
  averageAcademicLoad: number          // Carga académica promedio
  averageTeachingQuality: number       // Calidad de docencia promedio
  averageContentRelevance: number      // Relevancia de contenidos promedio
  averageAttendanceImportance: number  // Importancia de asistencia promedio
  totalReviews: number                 // Count of reviews
  // Tag statistics: tagId -> count
  tagStatistics?: Record<string, number>  // e.g., { "carga-alta": 12, "profesor-bueno": 18 }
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
