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

    const body = await readBody(event)
    const { courseId } = body

    if (!courseId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Course ID is required'
      })
    }

    // Find the favorite document
    const favoriteQuery = await firestoreDb
      .collection('favorites')
      .where('userId', '==', user.uid)
      .where('courseId', '==', courseId)
      .limit(1)
      .get()

    if (favoriteQuery.empty) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Favorite not found'
      })
    }

    // Delete the favorite
    await favoriteQuery.docs[0].ref.delete()

    return {
      success: true,
      message: 'Course removed from favorites'
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error removing favorite:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error removing favorite'
    })
  }
})
