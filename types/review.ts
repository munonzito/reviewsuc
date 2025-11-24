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
  tags: string[]                // Predefined thematic tags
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
  tags: string[]
  professor?: string
  semester?: string
  isAnonymous: boolean
}

// Predefined review tags
export const REVIEW_TAGS = [
  { id: 'carga-alta', label: 'Carga Alta', emoji: '📚' },
  { id: 'profesor-bueno', label: 'Profesor Bueno', emoji: '👨‍🏫' },
  { id: 'ramo-entretenido', label: 'Ramo Entretenido', emoji: '🎉' },
  { id: 'asistencia-obligatoria', label: 'Asistencia Obligatoria', emoji: '📅' },
  { id: 'evaluaciones-justas', label: 'Evaluaciones Justas', emoji: '✅' },
  { id: 'material-util', label: 'Material Útil', emoji: '📖' },
] as const

export type ReviewTagId = typeof REVIEW_TAGS[number]['id']
