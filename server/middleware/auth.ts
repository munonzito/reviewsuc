import { firebaseAuth } from '../lib/firebase'
import type { ReviewsUCUser } from '../../types/user'

export default defineEventHandler(async (event) => {
  const sessionCookie = getCookie(event, 'session')
  let user: ReviewsUCUser | null = null

  if (sessionCookie) {
    try {
      const decoded = await firebaseAuth.verifySessionCookie(sessionCookie, true)
      user = {
        uid: decoded.uid,
        email: decoded.email,
      }
      event.context.user = user
    } catch (_e) {
      // Session verification failed
      user = null
    }
  }

  event.context.user = user
})
