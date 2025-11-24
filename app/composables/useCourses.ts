import type { Course, CourseListResponse } from '~/types/course'

export const useCourses = () => {
  const courses = useState<Course[]>('courses', () => [])
  const loading = useState('coursesLoading', () => false)
  const loadingMore = useState('coursesLoadingMore', () => false)
  const error = useState<string | null>('coursesError', () => null)
  const hasMore = useState('coursesHasMore', () => true)
  const currentOffset = useState('coursesOffset', () => 0)

  const fetchCourses = async (params?: {
    search?: string
    department?: string
    sortBy?: string
    limit?: number
    append?: boolean
  }) => {
    const isAppending = params?.append || false
    
    if (isAppending) {
      loadingMore.value = true
    } else {
      loading.value = true
      currentOffset.value = 0
      hasMore.value = true
    }
    
    error.value = null

    try {
      const limit = params?.limit || 20
      const offset = isAppending ? currentOffset.value : 0

      // Build query params without the 'append' flag
      const { append, ...queryParams } = params || {}

      const response = await $fetch<CourseListResponse>('/api/courses', {
        query: {
          ...queryParams,
          limit,
          offset
        }
      })

      if (isAppending) {
        courses.value = [...courses.value, ...response.courses]
      } else {
        courses.value = response.courses
      }

      // Update pagination state
      currentOffset.value = offset + response.courses.length
      hasMore.value = response.courses.length === limit

      return response.courses
    } catch (e: any) {
      error.value = e.message || 'Error al cargar los cursos'
      console.error('Error fetching courses:', e)
      return []
    } finally {
      loading.value = false
      loadingMore.value = false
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
    loadingMore,
    error,
    hasMore,
    fetchCourses,
    getCourseById
  }
}
