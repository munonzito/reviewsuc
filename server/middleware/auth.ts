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
      console.log('Server middleware: verified session for', user.email)
    } catch (e) {
      // Session verification failed
      console.log('Server middleware: session verification failed', e)
      user = null
    }
  } else {
    console.log('Server middleware: no session cookie found')
  }

  event.context.user = user
})
