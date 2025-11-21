import type { Course, CourseListResponse } from '~/types/course'

export const useCourses = () => {
  const courses = useState<Course[]>('courses', () => [])
  const loading = useState('coursesLoading', () => false)
  const error = useState<string | null>('coursesError', () => null)

  const fetchCourses = async (params?: {
    search?: string
    department?: string
    sortBy?: string
    limit?: number
  }) => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<CourseListResponse>('/api/courses', {
        query: params
      })

      courses.value = response.courses
      return response.courses
    } catch (e: any) {
      error.value = e.message || 'Error al cargar los cursos'
      console.error('Error fetching courses:', e)
      return []
    } finally {
      loading.value = false
    }
  }

  const getCourseById = async (id: string) => {
    try {
      const response = await $fetch(`/api/courses/${id}`)
      return response.course
    } catch (e) {
      console.error('Error fetching course:', e)
      return null
    }
  }

  return {
    courses,
    loading,
    error,
    fetchCourses,
    getCourseById
  }
}
