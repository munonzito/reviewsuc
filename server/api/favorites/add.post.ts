import { firestoreDb } from '../../lib/firebase'
import { FieldValue } from 'firebase-admin/firestore'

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

    // Verify course exists
    const courseDoc = await firestoreDb.collection('courses').doc(courseId).get()
    if (!courseDoc.exists) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Course not found'
      })
    }

    // Check if already favorited (to prevent duplicates)
    const existingFavorite = await firestoreDb
      .collection('favorites')
      .where('userId', '==', user.uid)
      .where('courseId', '==', courseId)
      .limit(1)
      .get()

    if (!existingFavorite.empty) {
      return {
        success: true,
        message: 'Course is already in favorites',
        favoriteId: existingFavorite.docs[0].id
      }
    }

    // Add to favorites
    const favoriteRef = await firestoreDb.collection('favorites').add({
      userId: user.uid,
      courseId: courseId,
      createdAt: FieldValue.serverTimestamp()
    })

    return {
      success: true,
      message: 'Course added to favorites',
      favoriteId: favoriteRef.id
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error adding favorite:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error adding favorite'
    })
  }
})
