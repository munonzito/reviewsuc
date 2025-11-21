import { Timestamp } from 'firebase-admin/firestore'

export interface User {
  uid: string                   // Firebase Auth UID
  email: string                 // UC institutional email
  name?: string                 // Optional display name
  degree?: string               // e.g., "Ingeniería Civil Industrial"
  hasCompletedProfile: boolean  // Profile completion status
  reviewsWritten: number        // Denormalized count
  createdAt: Timestamp
  lastActiveAt: Timestamp
}

export interface ReviewsUCUser {
  uid: string
  email?: string
  name?: string
  degree?: string
}
