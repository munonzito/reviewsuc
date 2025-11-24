/**
 * Recalculate Course Averages
 * 
 * This script recalculates all course averages based on existing reviews.
 * Run this after migrating the course schema if you have existing reviews.
 * 
 * Run with: npx tsx scripts/recalculate_course_averages.ts
 */

import * as admin from 'firebase-admin'
import { config } from 'dotenv'

// Load environment variables
config()

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.GOOGLE_SERVICE_ACCOUNT_PROJECT_ID,
      privateKey: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      clientEmail: process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL,
    })
  })
}

const db = admin.firestore()

async function recalculateCourseAverages() {
  console.log('🔄 Recalculating course averages from reviews...\n')

  try {
    // Get all courses
    const coursesSnapshot = await db.collection('courses').get()
    
    console.log(`📚 Found ${coursesSnapshot.size} courses\n`)

    for (const courseDoc of coursesSnapshot.docs) {
      const courseData = courseDoc.data()
      const courseId = courseDoc.id
      
      console.log(`Processing: ${courseData.code} - ${courseData.name}`)

      // Get all reviews for this course
      const reviewsSnapshot = await db
        .collection('reviews')
        .where('courseId', '==', courseId)
        .get()

      if (reviewsSnapshot.empty) {
        console.log(`  ⚠️  No reviews found, keeping zeros`)
        continue
      }

      // Calculate averages
      let totalAcademicLoad = 0
      let totalTeachingQuality = 0
      let totalContentRelevance = 0
      let totalAttendanceImportance = 0
      const reviewCount = reviewsSnapshot.size

      reviewsSnapshot.forEach((reviewDoc) => {
        const review = reviewDoc.data()
        totalAcademicLoad += review.academicLoad || 0
        totalTeachingQuality += review.teachingQuality || 0
        totalContentRelevance += review.contentRelevance || 0
        totalAttendanceImportance += review.attendanceImportance || 0
      })

      const newAverages = {
        averageAcademicLoad: totalAcademicLoad / reviewCount,
        averageTeachingQuality: totalTeachingQuality / reviewCount,
        averageContentRelevance: totalContentRelevance / reviewCount,
        averageAttendanceImportance: totalAttendanceImportance / reviewCount,
        totalReviews: reviewCount,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      }

      // Update course
      await courseDoc.ref.update(newAverages)

      console.log(`  ✅ Updated with ${reviewCount} reviews`)
      console.log(`     Carga: ${newAverages.averageAcademicLoad.toFixed(2)}`)
      console.log(`     Docencia: ${newAverages.averageTeachingQuality.toFixed(2)}`)
      console.log(`     Relevancia: ${newAverages.averageContentRelevance.toFixed(2)}`)
      console.log(`     Asistencia: ${newAverages.averageAttendanceImportance.toFixed(2)}`)
      console.log()
    }

    console.log('✅ All course averages recalculated!')

  } catch (error) {
    console.error('❌ Recalculation failed:', error)
    process.exit(1)
  }
}

// Run recalculation
recalculateCourseAverages()
  .then(() => {
    console.log('\n✨ Recalculation complete!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Error:', error)
    process.exit(1)
  })
