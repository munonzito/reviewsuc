import { firestoreDb } from '../../lib/firebase'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')

    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'User ID is required'
      })
    }

    const doc = await firestoreDb.collection('users').doc(id).get()

    if (!doc.exists) {
      throw createError({
        statusCode: 404,
        statusMessage: 'User not found'
      })
    }

    const data = doc.data()!

    return {
      success: true,
      user: {
        uid: doc.id,
        email: data.email,
        name: data.name,
        degree: data.degree,
        hasCompletedProfile: data.hasCompletedProfile,
        reviewsWritten: data.reviewsWritten || 0,
        createdAt: data.createdAt?.toDate().toISOString() || null,
        lastActiveAt: data.lastActiveAt?.toDate().toISOString() || null
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error fetching user:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error fetching user'
    })
  }
})
