import { firestoreDb } from '../../lib/firebase'
import type { FavoriteWithCourse } from '~/types/favorite'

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

    // Get user's favorites
    const favoritesSnapshot = await firestoreDb
      .collection('favorites')
      .where('userId', '==', user.uid)
      .orderBy('createdAt', 'desc')
      .get()

    if (favoritesSnapshot.empty) {
      return {
        success: true,
        favorites: [],
        count: 0
      }
    }

    // Fetch course details for each favorite
    const favorites: FavoriteWithCourse[] = []
    
    for (const doc of favoritesSnapshot.docs) {
      const data = doc.data()
      
      // Fetch course data
      const courseDoc = await firestoreDb.collection('courses').doc(data.courseId).get()
      
      favorites.push({
        id: doc.id,
        userId: data.userId,
        courseId: data.courseId,
        createdAt: data.createdAt,
        course: courseDoc.exists ? {
          id: courseDoc.id,
          ...courseDoc.data()
        } as any : undefined
      })
    }

    return {
      success: true,
      favorites,
      count: favorites.length
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error fetching favorites:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error fetching favorites'
    })
  }
})
