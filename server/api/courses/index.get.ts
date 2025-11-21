import { firestoreDb } from '../../lib/firebase'
import type { Course } from '../../../types/course'

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event)
    const {
      search = '',
      department = '',
      sortBy = 'name', // 'name', 'code', 'averageRating', 'totalReviews'
      limit = 20,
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
        averageRating: data.averageRating || 0,
        totalReviews: data.totalReviews || 0,
        professors: data.professors || [],
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      })
    })

    // Client-side filtering by search term (name or code)
    if (search && typeof search === 'string') {
      const searchLower = search.toLowerCase()
      courses = courses.filter((course) => 
        course.name.toLowerCase().includes(searchLower) ||
        course.code.toLowerCase().includes(searchLower)
      )
    }

    // Sort courses
    courses.sort((a, b) => {
      switch (sortBy) {
        case 'code':
          return a.code.localeCompare(b.code)
        case 'averageRating':
          return b.averageRating - a.averageRating
        case 'totalReviews':
          return b.totalReviews - a.totalReviews
        case 'name':
        default:
          return a.name.localeCompare(b.name)
      }
    })

    // Apply limit
    const limitNum = typeof limit === 'string' ? parseInt(limit) : 20
    courses = courses.slice(0, limitNum)

    return {
      success: true,
      courses,
      count: courses.length,
    }
  } catch (error) {
    console.error('Error fetching courses:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error fetching courses'
    })
  }
})
