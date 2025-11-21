import { firestoreDb } from '../../lib/firebase'
import type { Course } from '../../../types/course'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')

    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Course ID is required'
      })
    }

    const doc = await firestoreDb.collection('courses').doc(id).get()

    if (!doc.exists) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Course not found'
      })
    }

    const data = doc.data()!
    const course: Course = {
      id: doc.id,
      code: data.code,
      name: data.name,
      department: data.department,
      credits: data.credits,
      averageRating: data.averageRating || 0,
      totalReviews: data.totalReviews || 0,
      professors: data.professors || [],
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    }

    return {
      success: true,
      course
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error fetching course:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error fetching course details'
    })
  }
})
