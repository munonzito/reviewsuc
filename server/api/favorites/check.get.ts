import { firestoreDb } from '../../lib/firebase'

export default defineEventHandler(async (event) => {
  try {
    // Get authenticated user from middleware
    const user = event.context.user
    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized'
      })
    }

    const query = getQuery(event)
    const { courseId } = query

    if (!courseId || typeof courseId !== 'string') {
      throw createError({
        statusCode: 400,
        statusMessage: 'Course ID is required'
      })
    }

    // Check if favorite exists
    const favoriteQuery = await firestoreDb
      .collection('favorites')
      .where('userId', '==', user.uid)
      .where('courseId', '==', courseId)
      .limit(1)
      .get()

    return {
      success: true,
      isFavorited: !favoriteQuery.empty
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error checking favorite:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error checking favorite'
    })
  }
})
