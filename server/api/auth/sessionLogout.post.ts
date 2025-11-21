export default defineEventHandler(async (event) => {
  // Clear the session cookie
  setCookie(event, 'session', '', {
    maxAge: 0,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
  })

  return {
    success: true,
    message: 'Session cleared'
  }
})
