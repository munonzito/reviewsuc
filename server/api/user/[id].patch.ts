import { firestoreDb } from '../../lib/firebase'
import { FieldValue } from 'firebase-admin/firestore'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')

    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'User ID is required'
      })
    }

    const body = await readBody(event)
    const { name, degree, hasCompletedProfile } = body

    const updateData: any = {
      lastActiveAt: FieldValue.serverTimestamp()
    }

    if (name !== undefined) updateData.name = name
    if (degree !== undefined) updateData.degree = degree
    if (hasCompletedProfile !== undefined) updateData.hasCompletedProfile = hasCompletedProfile

    await firestoreDb.collection('users').doc(id).update(updateData)

    return {
      success: true,
      message: 'User updated successfully'
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error updating user:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error updating user'
    })
  }
})
