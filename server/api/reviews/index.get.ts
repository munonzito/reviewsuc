import { firestoreDb } from '../../lib/firebase'
import type { Review } from '../../../types/review'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const { courseId } = query

    if (!courseId || typeof courseId !== 'string') {
      throw createError({
        statusCode: 400,
        statusMessage: 'Course ID is required'
      })
    }

    // Fetch reviews for the course
    const snapshot = await firestoreDb
      .collection('reviews')
      .where('courseId', '==', courseId)
      .orderBy('createdAt', 'desc')
      .get()

    const reviews: Review[] = []

    snapshot.forEach((doc) => {
      const data = doc.data()
      reviews.push({
        id: doc.id,
        courseId: data.courseId,
        courseCode: data.courseCode,
        courseName: data.courseName,
        userId: data.userId,
        userEmail: data.userEmail,
        isAnonymous: data.isAnonymous,
        academicLoad: data.academicLoad,
        teachingQuality: data.teachingQuality,
        contentRelevance: data.contentRelevance,
        attendanceImportance: data.attendanceImportance,
        comment: data.comment,
        tags: data.tags || [],
        professor: data.professor,
        semester: data.semester,
        helpfulVotes: data.helpfulVotes || 0,
        notHelpfulVotes: data.notHelpfulVotes || 0,
        reportCount: data.reportCount || 0,
        createdAt: data.createdAt?.toDate?.() || data.createdAt,
        updatedAt: data.updatedAt?.toDate?.() || data.updatedAt,
      } as any)
    })

    return {
      success: true,
      reviews,
      count: reviews.length
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error fetching reviews:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error fetching reviews'
    })
  }
})
