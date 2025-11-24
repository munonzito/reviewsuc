import { firestoreDb } from '../../lib/firebase'
import { FieldValue } from 'firebase-admin/firestore'
import type { ReviewsUCUser } from '../../../types/user'

export default defineEventHandler(async (event) => {
  try {
    // Authenticate user
    const user = event.context.user as ReviewsUCUser | null
    if (!user || !user.uid) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Debes iniciar sesión para escribir una reseña'
      })
    }

    const body = await readBody(event)
    const {
      courseId,
      academicLoad,
      teachingQuality,
      contentRelevance,
      attendanceImportance,
      comment,
      tags,
      professor,
      semester,
      isAnonymous
    } = body

    // Validate required fields
    if (!courseId || !comment) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Faltan campos requeridos'
      })
    }

    // Validate ratings (1-5)
    const ratings = [academicLoad, teachingQuality, contentRelevance, attendanceImportance]
    if (ratings.some(r => r < 1 || r > 5)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Las calificaciones deben estar entre 1 y 5'
      })
    }

    // Check if user already reviewed this course
    const existingReview = await firestoreDb
      .collection('reviews')
      .where('courseId', '==', courseId)
      .where('userId', '==', user.uid)
      .limit(1)
      .get()

    if (!existingReview.empty) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Ya has escrito una reseña para este curso'
      })
    }

    // Get course details
    const courseDoc = await firestoreDb.collection('courses').doc(courseId).get()
    if (!courseDoc.exists) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Curso no encontrado'
      })
    }

    const courseData = courseDoc.data()!

    // Create review
    const reviewRef = await firestoreDb.collection('reviews').add({
      courseId,
      courseCode: courseData.code,
      courseName: courseData.name,
      userId: user.uid,
      userEmail: user.email || '',
      isAnonymous: isAnonymous || false,
      academicLoad,
      teachingQuality,
      contentRelevance,
      attendanceImportance,
      comment,
      tags: tags || [],
      professor: professor || null,
      semester: semester || null,
      helpfulVotes: 0,
      notHelpfulVotes: 0,
      reportCount: 0,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    })

    // Update course averages for each rating category
    const currentTotal = courseData.totalReviews || 0
    const newTotal = currentTotal + 1
    
    // Calculate new averages for each metric
    const currentAcademicLoad = courseData.averageAcademicLoad || 0
    const currentTeachingQuality = courseData.averageTeachingQuality || 0
    const currentContentRelevance = courseData.averageContentRelevance || 0
    const currentAttendanceImportance = courseData.averageAttendanceImportance || 0
    
    const newAcademicLoad = ((currentAcademicLoad * currentTotal) + academicLoad) / newTotal
    const newTeachingQuality = ((currentTeachingQuality * currentTotal) + teachingQuality) / newTotal
    const newContentRelevance = ((currentContentRelevance * currentTotal) + contentRelevance) / newTotal
    const newAttendanceImportance = ((currentAttendanceImportance * currentTotal) + attendanceImportance) / newTotal

    // Update tag statistics
    const currentTagStats = courseData.tagStatistics || {}
    const newTagStats = { ...currentTagStats }
    
    // Increment count for each tag in the review
    if (tags && Array.isArray(tags)) {
      tags.forEach((tagId: string) => {
        newTagStats[tagId] = (newTagStats[tagId] || 0) + 1
      })
    }

    await firestoreDb.collection('courses').doc(courseId).update({
      averageAcademicLoad: newAcademicLoad,
      averageTeachingQuality: newTeachingQuality,
      averageContentRelevance: newContentRelevance,
      averageAttendanceImportance: newAttendanceImportance,
      totalReviews: newTotal,
      tagStatistics: newTagStats,
      updatedAt: FieldValue.serverTimestamp(),
    })

    // Update user review count
    const userDoc = firestoreDb.collection('users').doc(user.uid)
    const userSnap = await userDoc.get()
    if (userSnap.exists) {
      const userData = userSnap.data()!
      await userDoc.update({
        reviewsWritten: (userData.reviewsWritten || 0) + 1,
        lastActiveAt: FieldValue.serverTimestamp(),
      })
    }

    return {
      success: true,
      reviewId: reviewRef.id,
      message: 'Reseña creada exitosamente'
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error creating review:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error al crear la reseña'
    })
  }
})
