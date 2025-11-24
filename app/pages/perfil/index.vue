<template>
  <div class="bg-gradient-to-br from-gradient-start to-gradient-end min-h-screen">
    <div class="max-w-4xl mx-auto px-8 py-12">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-white mb-2">Mi Perfil</h1>
        <p class="text-white/80">Gestiona tu información y revisa tu actividad</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center py-20">
        <div class="text-white">
          <svg class="animate-spin h-10 w-10 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p>Cargando perfil...</p>
        </div>
      </div>

      <!-- Profile Content -->
      <div v-else-if="userProfile" class="space-y-6">
        <!-- User Info Card -->
        <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
          <div class="flex items-start justify-between mb-6">
            <div>
              <h2 class="text-2xl font-bold text-white mb-2">{{ userProfile.name || 'Usuario' }}</h2>
              <p class="text-white/70">{{ userProfile.email }}</p>
              <p v-if="userProfile.degree" class="text-uc-yellow mt-1">{{ userProfile.degree }}</p>
            </div>
            <div class="w-20 h-20 bg-white rounded-full flex items-center justify-center text-4xl">
              👤
            </div>
          </div>

          <!-- Stats -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="bg-white/5 rounded-lg p-4 text-center">
              <p class="text-3xl font-bold text-white mb-1">{{ userProfile.reviewsWritten || 0 }}</p>
              <p class="text-white/70 text-sm">Reseñas Escritas</p>
            </div>
            <div class="bg-white/5 rounded-lg p-4 text-center">
              <p class="text-3xl font-bold text-white mb-1">{{ formatDate(userProfile.createdAt) }}</p>
              <p class="text-white/70 text-sm">Miembro desde</p>
            </div>
            <div class="bg-white/5 rounded-lg p-4 text-center">
              <p class="text-3xl font-bold text-white mb-1">{{ formatDate(userProfile.lastActiveAt) }}</p>
              <p class="text-white/70 text-sm">Última actividad</p>
            </div>
          </div>
        </div>

        <!-- Favorites Card -->
        <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
          <h3 class="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>⭐</span>
            <span>Mis Favoritos</span>
          </h3>

          <!-- Loading state -->
          <div v-if="favoritesLoading" class="text-white/70 text-center py-8">
            <svg class="animate-spin h-8 w-8 mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p>Cargando favoritos...</p>
          </div>

          <!-- Empty state -->
          <div v-else-if="favorites.length === 0" class="text-center py-8">
            <p class="text-white/70 mb-4">Aún no tienes cursos favoritos</p>
            <NuxtLink
              to="/cursos"
              class="inline-block bg-uc-blue hover:bg-uc-light-blue text-white font-medium px-6 py-3 rounded-full transition-colors duration-200"
            >
              Explorar Cursos
            </NuxtLink>
          </div>

          <!-- Favorites list -->
          <div v-else class="space-y-4">
            <div
              v-for="favorite in favorites"
              :key="favorite.id"
              class="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all duration-200"
            >
              <div v-if="favorite.course" class="flex items-start justify-between gap-4">
                <NuxtLink
                  :to="`/cursos/${favorite.courseId}`"
                  class="flex-1 min-w-0"
                >
                  <h4 class="text-white font-bold text-lg mb-1 hover:text-uc-yellow transition-colors">
                    {{ favorite.course.name }}
                  </h4>
                  <p class="text-uc-yellow text-sm mb-2">{{ favorite.course.code }}</p>
                  <div class="flex flex-wrap gap-2 text-sm text-white/70">
                    <span class="flex items-center gap-1">
                      <span>📚</span>
                      <span>{{ favorite.course.department }}</span>
                    </span>
                    <span class="flex items-center gap-1">
                      <span>💬</span>
                      <span>{{ favorite.course.totalReviews }} {{ favorite.course.totalReviews === 1 ? 'reseña' : 'reseñas' }}</span>
                    </span>
                  </div>
                </NuxtLink>
                <button
                  @click="handleRemoveFavorite(favorite.courseId)"
                  class="p-2 rounded-full bg-white/10 hover:bg-red-500/30 transition-all duration-200"
                  title="Quitar de favoritos"
                >
                  <span class="text-xl">🗑️</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Actions Card -->
        <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
          <h3 class="text-xl font-bold text-white mb-4">Acciones</h3>
          <div class="flex flex-wrap gap-3">
            <NuxtLink
              to="/cursos"
              class="bg-uc-blue hover:bg-uc-light-blue text-white font-medium px-6 py-3 rounded-full transition-colors duration-200"
            >
              Explorar Cursos
            </NuxtLink>
            <NuxtLink
              to="/chat"
              class="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-medium px-6 py-3 rounded-full transition-colors duration-200"
            >
              Asistente IA
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePageMeta({
  middleware: ['auth']
})

const { user } = useAuth()
const { favorites, fetchFavorites, removeFavorite, loading: favoritesLoading } = useFavorites()

const userProfile = ref<any>(null)
const loading = ref(true)

// Handle remove favorite
const handleRemoveFavorite = async (courseId: string) => {
  try {
    await removeFavorite(courseId)
  } catch (error) {
    console.error('Error removing favorite:', error)
  }
}

const formatDate = (timestamp: any) => {
  if (!timestamp) return 'N/A'
  
  try {
    // Handle Firestore timestamps (with toDate method)
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return 'N/A'
    }
    
    return new Intl.DateTimeFormat('es-CL', {
      year: 'numeric',
      month: 'short'
    }).format(date)
  } catch (e) {
    console.error('Error formatting date:', e, timestamp)
    return 'N/A'
  }
}

onMounted(async () => {
  try {
    // Load user profile and favorites in parallel
    const [profileResponse] = await Promise.all([
      $fetch(`/api/user/${user.value?.uid}`),
      fetchFavorites()
    ])
    userProfile.value = profileResponse.user
  } catch (e) {
    console.error('Error loading profile:', e)
  } finally {
    loading.value = false
  }
})

useHead({
  title: 'Mi Perfil',
  meta: [
    { name: 'description', content: 'Perfil de usuario en Reviews UC' }
  ]
})
</script>
