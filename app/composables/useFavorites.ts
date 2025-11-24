import type { FavoriteWithCourse } from '~/types/favorite'

export const useFavorites = () => {
  const { user, isAuthenticated } = useAuth()
  
  // State
  const favorites = useState<FavoriteWithCourse[]>('favorites', () => [])
  const favoritedCourseIds = computed(() => 
    favorites.value.map(f => f.courseId)
  )
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Check if a course is favorited
  const isFavorited = (courseId: string): boolean => {
    return favoritedCourseIds.value.includes(courseId)
  }

  // Fetch user's favorites
  const fetchFavorites = async () => {
    if (!isAuthenticated.value) {
      favorites.value = []
      return
    }

    loading.value = true
    error.value = null

    try {
      const response = await $fetch<any>('/api/favorites', {
        method: 'GET'
      })

      if (response.success) {
        favorites.value = response.favorites
      }
    } catch (e: any) {
      console.error('Error fetching favorites:', e)
      error.value = e.message || 'Error loading favorites'
    } finally {
      loading.value = false
    }
  }

  // Add a course to favorites
  const addFavorite = async (courseId: string) => {
    if (!isAuthenticated.value) {
      throw new Error('You must be logged in to add favorites')
    }

    loading.value = true
    error.value = null

    try {
      const response = await $fetch<any>('/api/favorites/add', {
        method: 'POST',
        body: { courseId }
      })

      if (response.success) {
        // Refresh favorites list
        await fetchFavorites()
      }

      return response
    } catch (e: any) {
      console.error('Error adding favorite:', e)
      error.value = e.message || 'Error adding to favorites'
      throw e
    } finally {
      loading.value = false
    }
  }

  // Remove a course from favorites
  const removeFavorite = async (courseId: string) => {
    if (!isAuthenticated.value) {
      throw new Error('You must be logged in to remove favorites')
    }

    loading.value = true
    error.value = null

    try {
      const response = await $fetch<any>('/api/favorites/remove', {
        method: 'DELETE',
        body: { courseId }
      })

      if (response.success) {
        // Remove from local state immediately for better UX
        favorites.value = favorites.value.filter(f => f.courseId !== courseId)
      }

      return response
    } catch (e: any) {
      console.error('Error removing favorite:', e)
      error.value = e.message || 'Error removing from favorites'
      throw e
    } finally {
      loading.value = false
    }
  }

  // Toggle favorite status
  const toggleFavorite = async (courseId: string) => {
    if (isFavorited(courseId)) {
      await removeFavorite(courseId)
    } else {
      await addFavorite(courseId)
    }
  }

  return {
    favorites,
    favoritedCourseIds,
    loading,
    error,
    isFavorited,
    fetchFavorites,
    addFavorite,
    removeFavorite,
    toggleFavorite
  }
}
