import { firestoreDb } from '../../lib/firebase'
import { FieldValue } from 'firebase-admin/firestore'
import type { ReviewsUCUser } from '../../../types/user'

export default defineEventHandler(async (event) => {
  try {
    const user = event.context.user as ReviewsUCUser | null
    if (!user || !user.uid) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Debes iniciar sesión para votar'
      })
    }

    const { reviewId, vote } = await readBody(event)

    if (!reviewId || !vote) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Faltan parámetros requeridos'
      })
    }

    if (vote !== 'helpful' && vote !== 'not_helpful') {
      throw createError({
        statusCode: 400,
        statusMessage: 'Voto inválido'
      })
    }

    // Check if user already voted
    const voteDoc = await firestoreDb
      .collection('reviews')
      .doc(reviewId)
      .collection('votes')
      .doc(user.uid)
      .get()

    const reviewRef = firestoreDb.collection('reviews').doc(reviewId)
    const reviewSnap = await reviewRef.get()

    if (!reviewSnap.exists) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Reseña no encontrada'
      })
    }

    if (voteDoc.exists) {
      const oldVote = voteDoc.data()!.vote

      // If same vote, remove it (toggle)
      if (oldVote === vote) {
        await voteDoc.ref.delete()
        await reviewRef.update({
          [vote === 'helpful' ? 'helpfulVotes' : 'notHelpfulVotes']: FieldValue.increment(-1)
        })
      } else {
        // Change vote
        await voteDoc.ref.update({
          vote,
          createdAt: FieldValue.serverTimestamp()
        })
        await reviewRef.update({
          [oldVote === 'helpful' ? 'helpfulVotes' : 'notHelpfulVotes']: FieldValue.increment(-1),
          [vote === 'helpful' ? 'helpfulVotes' : 'notHelpfulVotes']: FieldValue.increment(1)
        })
      }
    } else {
      // New vote
      await firestoreDb
        .collection('reviews')
        .doc(reviewId)
        .collection('votes')
        .doc(user.uid)
        .set({
          userId: user.uid,
          vote,
          createdAt: FieldValue.serverTimestamp()
        })

      await reviewRef.update({
        [vote === 'helpful' ? 'helpfulVotes' : 'notHelpfulVotes']: FieldValue.increment(1)
      })
    }

    return {
      success: true,
      message: 'Voto registrado'
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error voting:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error al registrar el voto'
    })
  }
})
