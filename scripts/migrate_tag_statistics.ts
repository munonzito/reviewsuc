/**
 * Migration Script: Initialize Tag Statistics for Existing Courses
 * 
 * This script calculates tag statistics for all existing courses by aggregating
 * tags from their reviews. It updates each course document with the tagStatistics field.
 * 
 * Run with: npx tsx scripts/migrate_tag_statistics.ts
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

async function migrateTagStatistics() {
  console.log('🔄 Calculating tag statistics for existing courses...\n')

  try {
    // Get all courses
    const coursesSnapshot = await db.collection('courses').get()
    
    console.log(`📚 Found ${coursesSnapshot.size} courses to process\n`)

    let updatedCount = 0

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
        console.log(`  ℹ️  No reviews found, setting empty statistics`)
        await courseDoc.ref.update({
          tagStatistics: {},
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        })
        updatedCount++
        continue
      }

      // Aggregate tag counts
      const tagCounts: Record<string, number> = {}

      reviewsSnapshot.forEach((reviewDoc) => {
        const review = reviewDoc.data()
        const tags = review.tags || []
        
        tags.forEach((tagId: string) => {
          tagCounts[tagId] = (tagCounts[tagId] || 0) + 1
        })
      })

      // Update course with tag statistics
      await courseDoc.ref.update({
        tagStatistics: tagCounts,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      })

      console.log(`  ✅ Updated with ${reviewsSnapshot.size} reviews`)
      
      // Display top tags
      const topTags = Object.entries(tagCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
      
      if (topTags.length > 0) {
        console.log(`  📊 Top tags:`)
        topTags.forEach(([tagId, count]) => {
          console.log(`     - ${tagId}: ${count}`)
        })
      }
      console.log()

      updatedCount++
    }

    console.log(`✅ Successfully migrated ${updatedCount} courses!`)

  } catch (error) {
    console.error('❌ Migration failed:', error)
    process.exit(1)
  }
}

// Run migration
migrateTagStatistics()
  .then(() => {
    console.log('\n✨ Migration complete!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Error:', error)
    process.exit(1)
  })
