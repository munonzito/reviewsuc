import { firebaseAuth } from '../../lib/firebase'

export default defineEventHandler(async (event) => {
  try {
    const { idToken } = await readBody(event)

    if (!idToken) {
      throw createError({
        statusCode: 400,
        statusMessage: 'ID token is required'
      })
    }

    // Verify the ID token
    const decodedToken = await firebaseAuth.verifyIdToken(idToken)

    // Create session cookie (expires in 14 days)
    const expiresIn = 60 * 60 * 24 * 14 * 1000 // 14 days
    const sessionCookie = await firebaseAuth.createSessionCookie(idToken, { expiresIn })

    // Set cookie
    setCookie(event, 'session', sessionCookie, {
      maxAge: expiresIn / 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/'
    })

    return {
      success: true,
      uid: decodedToken.uid
    }
  } catch (error) {
    console.error('Error creating session:', error)
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid ID token'
    })
  }
})
