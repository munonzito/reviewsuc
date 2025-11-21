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
          <div class="flex items-start justify-between mb-6">
            <div class="flex-1">
              <h1 class="text-4xl font-bold text-white mb-2">{{ course.name }}</h1>
              <p class="text-uc-yellow text-xl font-semibold">{{ course.code }}</p>
            </div>
            <div v-if="course.averageRating > 0" class="bg-uc-yellow/20 px-6 py-3 rounded-2xl">
              <div class="flex items-center gap-2 mb-1">
                <span class="text-yellow-300 text-2xl">⭐</span>
                <span class="text-white font-bold text-3xl">{{ course.averageRating.toFixed(1) }}</span>
              </div>
              <p class="text-white/70 text-sm text-center">{{ course.totalReviews }} reseñas</p>
            </div>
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

const course = ref<Course | null>(null)
const reviews = ref<Review[]>([])
const loading = ref(true)
const reviewsLoading = ref(false)
const showReviewForm = ref(false)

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
