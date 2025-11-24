/**
 * Migration Script: Update Course Schema
 * 
 * This script migrates existing courses from the old single averageRating
 * to the new separate rating fields.
 * 
 * Run with: npx tsx scripts/migrate_course_scores.ts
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

async function migrateCourseScores() {
  console.log('🔄 Starting course schema migration...\n')

  try {
    // Get all courses
    const coursesSnapshot = await db.collection('courses').get()
    
    console.log(`📚 Found ${coursesSnapshot.size} courses to migrate\n`)

    const batch = db.batch()
    let migratedCount = 0

    for (const doc of coursesSnapshot.docs) {
      const courseData = doc.data()
      
      console.log(`Processing: ${courseData.code} - ${courseData.name}`)

      // Update to new schema
      batch.update(doc.ref, {
        // Initialize all new fields to 0
        averageAcademicLoad: 0,
        averageTeachingQuality: 0,
        averageContentRelevance: 0,
        averageAttendanceImportance: 0,
        // Keep totalReviews
        totalReviews: courseData.totalReviews || 0,
        // Remove old field
        averageRating: admin.firestore.FieldValue.delete(),
        // Update timestamp
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      })

      migratedCount++
    }

    // Commit all updates
    await batch.commit()

    console.log(`\n✅ Successfully migrated ${migratedCount} courses!`)
    console.log('\n📝 Note: If courses have existing reviews, you need to recalculate averages.')
    console.log('   Run: npx tsx scripts/recalculate_course_averages.ts')

  } catch (error) {
    console.error('❌ Migration failed:', error)
    process.exit(1)
  }
}

// Run migration
migrateCourseScores()
  .then(() => {
    console.log('\n✨ Migration complete!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Error:', error)
    process.exit(1)
  })
