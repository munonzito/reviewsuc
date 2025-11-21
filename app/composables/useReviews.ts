import type { Review, ReviewListResponse, CreateReviewRequest } from '~/types/review'

export const useReviews = () => {
  const reviews = useState<Review[]>('reviews', () => [])
  const loading = useState('reviewsLoading', () => false)
  const error = useState<string | null>('reviewsError', () => null)

  const fetchReviews = async (courseId: string) => {
    loading.value = true
    error.value = null

    try {
      const response = await $fetch<ReviewListResponse>('/api/reviews', {
        query: { courseId }
      })

      reviews.value = response.reviews
      return response.reviews
    } catch (e: any) {
      error.value = e.message || 'Error al cargar las reseñas'
      console.error('Error fetching reviews:', e)
      return []
    } finally {
      loading.value = false
    }
  }

  const createReview = async (data: CreateReviewRequest) => {
    try {
      const response = await $fetch('/api/reviews/create', {
        method: 'POST',
        body: data
      })
      return { success: true, data: response }
    } catch (e: any) {
      return { 
        success: false, 
        error: e.data?.statusMessage || e.message || 'Error al crear la reseña' 
      }
    }
  }

  const voteReview = async (reviewId: string, vote: 'helpful' | 'not_helpful') => {
    try {
      await $fetch('/api/reviews/vote', {
        method: 'POST',
        body: { reviewId, vote }
      })
      return { success: true }
    } catch (e: any) {
      return { 
        success: false, 
        error: e.data?.statusMessage || e.message || 'Error al votar' 
      }
    }
  }

  const reportReview = async (reviewId: string, reason: string, description?: string) => {
    try {
      await $fetch('/api/reviews/report', {
        method: 'POST',
        body: { reviewId, reason, description }
      })
      return { success: true }
    } catch (e: any) {
      return { 
        success: false, 
        error: e.data?.statusMessage || e.message || 'Error al reportar' 
      }
    }
  }

  return {
    reviews,
    loading,
    error,
    fetchReviews,
    createReview,
    voteReview,
    reportReview
  }
}
