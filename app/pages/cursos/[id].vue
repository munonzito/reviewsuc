<template>
  <div class="bg-gradient-to-br from-gradient-start to-gradient-end min-h-screen">
    <div class="max-w-7xl mx-auto px-8 py-12">
      <!-- Back Button -->
      <NuxtLink
        to="/cursos"
        class="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6 transition-colors duration-200"
      >
        <span>←</span>
        <span>Volver a cursos</span>
      </NuxtLink>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <div class="text-white text-xl">
          <svg class="animate-spin h-10 w-10 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Cargando curso...
        </div>
      </div>

      <!-- Course Details -->
      <div v-else-if="course">
        <!-- Course Header Card -->
        <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 mb-8">
          <div class="mb-6 flex items-start justify-between">
            <div class="flex-1">
              <h1 class="text-4xl font-bold text-white mb-2">{{ course.name }}</h1>
              <p class="text-uc-yellow text-xl font-semibold">{{ course.code }}</p>
            </div>
            <!-- Favorite Button -->
            <button
              v-if="isAuthenticated"
              @click="handleToggleFavorite"
              :disabled="favoriteLoading"
              :class="[
                'p-3 rounded-full border-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ml-4',
                isFavorited(course.id) 
                  ? 'bg-uc-yellow/20 border-uc-yellow hover:bg-uc-yellow/30' 
                  : 'bg-white/10 border-white/40 hover:bg-white/20 hover:border-white/60'
              ]"
              :title="isFavorited(course.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                :class="[
                  'w-6 h-6 transition-all duration-200',
                  isFavorited(course.id) ? 'fill-uc-yellow stroke-uc-yellow' : 'fill-none stroke-white'
                ]"
                viewBox="0 0 24 24" 
                stroke-width="2" 
                stroke-linecap="round" 
                stroke-linejoin="round"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </button>
          </div>
          
          <!-- Separate Ratings Display -->
          <div v-if="course.totalReviews > 0" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div class="bg-white/5 backdrop-blur-sm rounded-xl p-4">
              <div class="text-white/60 text-sm mb-2 flex items-center gap-2">
                <span>📚</span>
                <span>Carga Académica</span>
              </div>
              <div class="flex items-baseline gap-2">
                <span class="text-white font-bold text-3xl">{{ course.averageAcademicLoad.toFixed(1) }}</span>
                <span class="text-white/50 text-sm">/5</span>
              </div>
              <p class="text-xs text-white/40 mt-1">{{ getRatingLabel(course.averageAcademicLoad, 'load') }}</p>
            </div>

            <div class="bg-white/5 backdrop-blur-sm rounded-xl p-4">
              <div class="text-white/60 text-sm mb-2 flex items-center gap-2">
                <span>👨‍🏫</span>
                <span>Calidad Docencia</span>
              </div>
              <div class="flex items-baseline gap-2">
                <span class="text-uc-yellow font-bold text-3xl">{{ course.averageTeachingQuality.toFixed(1) }}</span>
                <span class="text-white/50 text-sm">/5</span>
              </div>
              <p class="text-xs text-white/40 mt-1">{{ getRatingLabel(course.averageTeachingQuality, 'quality') }}</p>
            </div>

            <div class="bg-white/5 backdrop-blur-sm rounded-xl p-4">
              <div class="text-white/60 text-sm mb-2 flex items-center gap-2">
                <span>💡</span>
                <span>Relevancia</span>
              </div>
              <div class="flex items-baseline gap-2">
                <span class="text-white font-bold text-3xl">{{ course.averageContentRelevance.toFixed(1) }}</span>
                <span class="text-white/50 text-sm">/5</span>
              </div>
              <p class="text-xs text-white/40 mt-1">{{ getRatingLabel(course.averageContentRelevance, 'relevance') }}</p>
            </div>

            <div class="bg-white/5 backdrop-blur-sm rounded-xl p-4">
              <div class="text-white/60 text-sm mb-2 flex items-center gap-2">
                <span>📅</span>
                <span>Asistencia</span>
              </div>
              <div class="flex items-baseline gap-2">
                <span class="text-white font-bold text-3xl">{{ course.averageAttendanceImportance.toFixed(1) }}</span>
                <span class="text-white/50 text-sm">/5</span>
              </div>
              <p class="text-xs text-white/40 mt-1">{{ getRatingLabel(course.averageAttendanceImportance, 'attendance') }}</p>
            </div>
          </div>
          
          <div v-if="course.totalReviews > 0" class="text-center text-white/70 text-sm mb-6">
            Basado en {{ course.totalReviews }} {{ course.totalReviews === 1 ? 'reseña' : 'reseñas' }}
          </div>

          <!-- Course Info Grid -->
          <div class="grid md:grid-cols-3 gap-6">
            <div class="bg-white/5 rounded-xl p-4">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-2xl">📚</span>
                <span class="text-white/70 text-sm">Departamento</span>
              </div>
              <p class="text-white font-semibold">{{ course.department }}</p>
            </div>

            <div v-if="course.credits" class="bg-white/5 rounded-xl p-4">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-2xl">🎯</span>
                <span class="text-white/70 text-sm">Créditos</span>
              </div>
              <p class="text-white font-semibold">{{ course.credits }} créditos</p>
            </div>

            <div v-if="course.professors && course.professors.length > 0" class="bg-white/5 rounded-xl p-4">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-2xl">👨‍🏫</span>
                <span class="text-white/70 text-sm">Profesores</span>
              </div>
              <p class="text-white font-semibold">{{ course.professors.join(', ') }}</p>
            </div>
          </div>
        </div>

        <!-- Review Form (if showing) -->
        <div v-if="showReviewForm" class="mb-8">
          <ReviewForm
            :course-id="course.id"
            @success="handleReviewSuccess"
            @cancel="showReviewForm = false"
          />
        </div>

        <!-- Reviews Section -->
        <div v-else class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-white">
              Reseñas del Curso
              <span v-if="course.totalReviews > 0" class="text-uc-yellow ml-2">({{ course.totalReviews }})</span>
            </h2>
            <button
              v-if="isAuthenticated && !showReviewForm"
              @click="showReviewForm = true"
              class="bg-uc-blue hover:bg-uc-light-blue text-white font-bold px-6 py-3 rounded-full transition-all duration-300 transform hover:scale-105"
            >
              Escribir Reseña
            </button>
          </div>

          <!-- Reviews List -->
          <ReviewList :reviews="reviews" :loading="reviewsLoading" />
        </div>
      </div>

      <!-- Error State -->
      <div v-else class="bg-error-red/20 border-2 border-error-red rounded-2xl p-6 text-white">
        <p class="font-semibold mb-2">Error al cargar el curso</p>
        <p class="text-sm text-white/80">El curso no existe o hubo un error al cargarlo</p>
        <NuxtLink
          to="/cursos"
          class="inline-block mt-4 bg-white/20 hover:bg-white/30 text-white font-medium px-4 py-2 rounded-lg transition-colors duration-200"
        >
          Volver a cursos
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Course } from '~/types/course'
import type { Review } from '~/types/review'
import ReviewForm from '~/components/review/ReviewForm.vue'
import ReviewList from '~/components/review/ReviewList.vue'

definePageMeta({
  middleware: ['auth']
})

const route = useRoute()
const { isAuthenticated } = useAuth()
const { getCourseById } = useCourses()
const { fetchReviews } = useReviews()
const { isFavorited, toggleFavorite } = useFavorites()

const course = ref<Course | null>(null)
const reviews = ref<Review[]>([])
const loading = ref(true)
const reviewsLoading = ref(false)
const showReviewForm = ref(false)
const favoriteLoading = ref(false)

// Handle favorite toggle
const handleToggleFavorite = async () => {
  if (!course.value) return
  favoriteLoading.value = true
  try {
    await toggleFavorite(course.value.id)
  } catch (error) {
    console.error('Error toggling favorite:', error)
  } finally {
    favoriteLoading.value = false
  }
}

const loadReviews = async (courseId: string) => {
  reviewsLoading.value = true
  reviews.value = await fetchReviews(courseId)
  reviewsLoading.value = false
}

const handleReviewSuccess = async () => {
  showReviewForm.value = false
  if (course.value) {
    // Reload course data to get updated averages
    course.value = await getCourseById(course.value.id)
    // Reload reviews
    await loadReviews(course.value.id)
  }
}

const getRatingLabel = (rating: number, type: string): string => {
  const labels: Record<string, string[]> = {
    load: ['Muy Baja', 'Baja', 'Media', 'Alta', 'Muy Alta'],
    quality: ['Muy Mala', 'Mala', 'Regular', 'Buena', 'Excelente'],
    relevance: ['Irrelevante', 'Poco Relevante', 'Regular', 'Relevante', 'Muy Relevante'],
    attendance: ['No Importante', 'Poco Importante', 'Regular', 'Importante', 'Obligatoria']
  }
  const index = Math.round(rating) - 1
  return labels[type]?.[index] || ''
}

onMounted(async () => {
  const courseId = route.params.id as string
  course.value = await getCourseById(courseId)
  if (course.value) {
    await loadReviews(courseId)
  }
  loading.value = false
})

useHead({
  title: computed(() => course.value ? `${course.value.name} - ${course.value.code}` : 'Curso'),
  meta: computed(() => [
    { 
      name: 'description', 
      content: course.value 
        ? `Reseñas y información sobre ${course.value.name} (${course.value.code}) - ${course.value.department}` 
        : 'Información del curso'
    }
  ])
})
</script>
