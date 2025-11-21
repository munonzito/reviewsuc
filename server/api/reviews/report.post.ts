import { firestoreDb } from '../../lib/firebase'
import { FieldValue } from 'firebase-admin/firestore'
import type { ReviewsUCUser } from '../../../types/user'

export default defineEventHandler(async (event) => {
  try {
    const user = event.context.user as ReviewsUCUser | null
    if (!user || !user.uid) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Debes iniciar sesión para reportar'
      })
    }

    const { reviewId, reason, description } = await readBody(event)

    if (!reviewId || !reason) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Faltan parámetros requeridos'
      })
    }

    // Check if review exists
    const reviewRef = firestoreDb.collection('reviews').doc(reviewId)
    const reviewSnap = await reviewRef.get()

    if (!reviewSnap.exists) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Reseña no encontrada'
      })
    }

    // Create report
    await firestoreDb.collection('reviewReports').add({
      reviewId,
      userId: user.uid,
      reason,
      description: description || null,
      status: 'pending',
      createdAt: FieldValue.serverTimestamp()
    })

    // Increment report count on review
    await reviewRef.update({
      reportCount: FieldValue.increment(1)
    })

    return {
      success: true,
      message: 'Reporte enviado. Será revisado por el equipo de moderación.'
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error reporting review:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error al enviar el reporte'
    })
  }
})
