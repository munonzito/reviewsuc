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

const userProfile = ref<any>(null)
const loading = ref(true)

const formatDate = (timestamp: any) => {
  if (!timestamp) return 'N/A'
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  return new Intl.DateTimeFormat('es-CL', {
    year: 'numeric',
    month: 'short'
  }).format(date)
}

onMounted(async () => {
  try {
    const response = await $fetch(`/api/user/${user.value?.uid}`)
    userProfile.value = response.user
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
