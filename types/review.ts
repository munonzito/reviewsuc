import { Timestamp } from 'firebase-admin/firestore'

export interface Review {
  id: string                    // Auto-generated
  courseId: string              // Reference to course
  courseCode: string            // Denormalized for queries
  courseName: string            // Denormalized for display
  userId: string                // Firebase Auth UID
  userEmail: string             // For validation (hashed/encrypted)
  isAnonymous: boolean          // User choice
  
  // Ratings (1-5 scale)
  academicLoad: number          // Carga académica
  teachingQuality: number       // Calidad de docencia
  contentRelevance: number      // Relevancia de contenidos
  attendanceImportance: number  // Importancia de asistencia
  
  // Qualitative data
  comment: string               // Written review
  professor?: string            // Optional professor name
  semester?: string             // e.g., "2024-1"
  
  // Engagement metrics
  helpfulVotes: number          // Count of helpful votes
  notHelpfulVotes: number       // Count of not helpful votes
  reportCount: number           // Moderation tracking
  
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface ReviewVote {
  userId: string
  vote: 'helpful' | 'not_helpful'
  createdAt: Timestamp
}

export interface ReviewReport {
  id: string
  reviewId: string
  userId: string
  reason: string
  description?: string
  status: 'pending' | 'reviewed' | 'actioned'
  createdAt: Timestamp
}

export interface ReviewListResponse {
  success: boolean
  reviews: Review[]
  count: number
}

export interface CreateReviewRequest {
  courseId: string
  academicLoad: number
  teachingQuality: number
  contentRelevance: number
  attendanceImportance: number
  comment: string
  professor?: string
  semester?: string
  isAnonymous: boolean
}
