import { firestoreDb } from '../../lib/firebase'
import type { Course } from '../../../types/course'

/**
 * Helper function to normalize strings for accent-insensitive comparison
 */
function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents/tildes
}

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const {
      search = '',
      department = '',
      sortBy = 'name', // 'name', 'code', 'teachingQuality', 'totalReviews'
      limit = 20,
      offset = 0,
    } = query

    let coursesQuery = firestoreDb.collection('courses')

    // Filter by department if provided
    if (department && typeof department === 'string') {
      coursesQuery = coursesQuery.where('department', '==', department) as any
    }

    // Get all courses
    const snapshot = await coursesQuery.get()
    let courses: Course[] = []

    snapshot.forEach((doc) => {
      const data = doc.data()
      courses.push({
        id: doc.id,
        code: data.code,
        name: data.name,
        department: data.department,
        credits: data.credits,
        averageAcademicLoad: data.averageAcademicLoad || 0,
        averageTeachingQuality: data.averageTeachingQuality || 0,
        averageContentRelevance: data.averageContentRelevance || 0,
        averageAttendanceImportance: data.averageAttendanceImportance || 0,
        totalReviews: data.totalReviews || 0,
        tagStatistics: data.tagStatistics || {},
        professors: data.professors || [],
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      })
    })

    // Client-side filtering by search term (name or code)
    // Uses accent-insensitive comparison
    if (search && typeof search === 'string') {
      const searchNormalized = normalizeString(search)
      courses = courses.filter((course) => 
        normalizeString(course.name).includes(searchNormalized) ||
        normalizeString(course.code).includes(searchNormalized)
      )
    }

    // Sort courses
    courses.sort((a, b) => {
      switch (sortBy) {
        case 'code':
          return a.code.localeCompare(b.code)
        case 'teachingQuality':
          return b.averageTeachingQuality - a.averageTeachingQuality
        case 'totalReviews':
          return b.totalReviews - a.totalReviews
        case 'name':
        default:
          return a.name.localeCompare(b.name)
      }
    })

    // Apply pagination (offset + limit)
    const limitNum = typeof limit === 'string' ? parseInt(limit) : 20
    const offsetNum = typeof offset === 'string' ? parseInt(offset) : 0
    const paginatedCourses = courses.slice(offsetNum, offsetNum + limitNum)

    return {
      success: true,
      courses: paginatedCourses,
      count: paginatedCourses.length,
      total: courses.length,
    }
  } catch (error) {
    console.error('Error fetching courses:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error fetching courses'
    })
  }
})
