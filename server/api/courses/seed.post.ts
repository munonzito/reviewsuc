import { seedCourses } from '../../utils/seedCourses'

/**
 * Endpoint to seed the database with initial courses
 * DELETE THIS ENDPOINT AFTER SEEDING IN PRODUCTION!
 */
export default defineEventHandler(async (event) => {
  try {
    await seedCourses()
    return {
      success: true,
      message: 'Courses seeded successfully'
    }
  } catch (error) {
    console.error('Error seeding courses:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error seeding courses'
    })
  }
})
