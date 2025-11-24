<template>
  <div class="bg-gradient-to-br from-gradient-start to-gradient-end min-h-screen">
    <div class="max-w-7xl mx-auto px-8 py-12">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-white mb-4">Explorar Cursos</h1>
        <p class="text-white/80 text-lg">
          Encuentra información sobre cursos de Ingeniería UC y lee reseñas de otros estudiantes
        </p>
      </div>

      <!-- Search and Filters -->
      <div class="mb-8">
        <CourseSearchBar
          v-model:search="searchQuery"
          v-model:department="departmentFilter"
          v-model:sortBy="sortBy"
          @filter="loadCourses"
        />
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <div class="text-white text-xl">
          <svg class="animate-spin h-10 w-10 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Cargando cursos...
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-error-red/20 border-2 border-error-red rounded-2xl p-6 text-white">
        <p class="font-semibold mb-2">Error al cargar los cursos</p>
        <p class="text-sm text-white/80">{{ error }}</p>
        <button
          @click="loadCourses"
          class="mt-4 bg-white/20 hover:bg-white/30 text-white font-medium px-4 py-2 rounded-lg transition-colors duration-200"
        >
          Reintentar
        </button>
      </div>

      <!-- Courses Grid -->
      <div v-else-if="courses.length > 0" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <CourseCard
          v-for="course in courses"
          :key="course.id"
          :course="course"
        />
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-20">
        <div class="text-6xl mb-4">🔍</div>
        <h3 class="text-2xl font-bold text-white mb-2">No se encontraron cursos</h3>
        <p class="text-white/80 mb-6">
          Intenta ajustar tus filtros de búsqueda
        </p>
        <button
          @click="clearFiltersAndReload"
          class="bg-white hover:bg-gray-100 text-uc-blue font-bold px-6 py-3 rounded-full transition-all duration-300 transform hover:scale-105"
        >
          Limpiar filtros
        </button>
      </div>

      <!-- Load More Indicator -->
      <div v-if="loadingMore" class="flex justify-center items-center py-8">
        <div class="text-white text-lg">
          <svg class="animate-spin h-8 w-8 mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Cargando más cursos...
        </div>
      </div>

      <!-- Results Count -->
      <div v-if="!loading && courses.length > 0" class="mt-8 text-center text-white/70">
        Mostrando {{ courses.length }} {{ courses.length === 1 ? 'curso' : 'cursos' }}
      </div>

      <!-- Scroll Sentinel for Infinite Scroll -->
      <div ref="scrollSentinel" class="h-4"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import CourseCard from '~/components/course/CourseCard.vue'
import CourseSearchBar from '~/components/course/CourseSearchBar.vue'

definePageMeta({
  middleware: ['auth']
})

const { courses, loading, loadingMore, error, hasMore, fetchCourses } = useCourses()
const searchQuery = ref('')
const departmentFilter = ref('')
const sortBy = ref('name')
const scrollSentinel = ref<HTMLElement | null>(null)

const loadCourses = async () => {
  await fetchCourses({
    search: searchQuery.value,
    department: departmentFilter.value,
    sortBy: sortBy.value,
  })
}

const loadMoreCourses = async () => {
  if (loadingMore.value || !hasMore.value) return

  await fetchCourses({
    search: searchQuery.value,
    department: departmentFilter.value,
    sortBy: sortBy.value,
    append: true,
  })
}

const clearFiltersAndReload = () => {
  searchQuery.value = ''
  departmentFilter.value = ''
  sortBy.value = 'name'
  loadCourses()
}

// Intersection Observer for infinite scroll
let observer: IntersectionObserver | null = null

onMounted(() => {
  loadCourses()

  // Set up infinite scroll observer
  if (scrollSentinel.value) {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry.isIntersecting && hasMore.value && !loading.value && !loadingMore.value) {
          loadMoreCourses()
        }
      },
      {
        rootMargin: '200px', // Trigger 200px before reaching the sentinel
      }
    )

    observer.observe(scrollSentinel.value)
  }
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
  }
})

useHead({
  title: 'Explorar Cursos',
  meta: [
    { name: 'description', content: 'Explora cursos de Ingeniería UC y lee reseñas de estudiantes' }
  ]
})
</script>
