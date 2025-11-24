import { Timestamp } from 'firebase-admin/firestore'
import type { Course } from './course'

export interface Favorite {
  id: string                    // Auto-generated Firestore ID
  userId: string                // Firebase Auth UID
  courseId: string              // Reference to course
  createdAt: Timestamp
}

export interface FavoriteWithCourse extends Favorite {
  course?: Course               // Populated course data
}

export interface FavoriteListResponse {
  success: boolean
  favorites: FavoriteWithCourse[]
  count: number
}

export interface FavoriteCheckResponse {
  success: boolean
  isFavorited: boolean
}
