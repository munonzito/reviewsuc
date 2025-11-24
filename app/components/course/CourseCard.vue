<template>
  <NuxtLink 
    :to="`/cursos/${course.id}`"
    class="block bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300 hover:scale-105 hover:shadow-xl relative"
  >
    <!-- Favorite Button -->
    <button
      v-if="isAuthenticated"
      @click.prevent="handleToggleFavorite"
      :disabled="favoriteLoading"
      :class="[
        'absolute top-4 right-4 z-10 p-2 rounded-full border-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed',
        isFavorited(course.id) 
          ? 'bg-uc-yellow/20 border-uc-yellow hover:bg-uc-yellow/30' 
          : 'bg-white/10 border-white/40 hover:bg-white/20 hover:border-white/60'
      ]"
      :title="isFavorited(course.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'"
    >
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        :class="[
          'w-5 h-5 transition-all duration-200',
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

    <div class="mb-4">
      <div class="flex items-start justify-between mb-3">
        <div class="flex-1 pr-12">
          <h3 class="text-xl font-bold text-white mb-1">{{ course.name }}</h3>
          <p class="text-uc-yellow font-semibold text-sm">{{ course.code }}</p>
        </div>
      </div>
      
      <!-- Separate Scores Grid -->
      <div v-if="course.totalReviews > 0" class="grid grid-cols-2 gap-2 mt-3">
        <div class="bg-white/5 rounded-lg px-2 py-1.5 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-white/60">📚 Carga</span>
            <span class="text-white font-bold">{{ course.averageAcademicLoad.toFixed(1) }}</span>
          </div>
        </div>
        <div class="bg-white/5 rounded-lg px-2 py-1.5 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-white/60">👨‍🏫 Docencia</span>
            <span class="text-uc-yellow font-bold">{{ course.averageTeachingQuality.toFixed(1) }}</span>
          </div>
        </div>
        <div class="bg-white/5 rounded-lg px-2 py-1.5 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-white/60">💡 Relevancia</span>
            <span class="text-white font-bold">{{ course.averageContentRelevance.toFixed(1) }}</span>
          </div>
        </div>
        <div class="bg-white/5 rounded-lg px-2 py-1.5 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-white/60">📅 Asistencia</span>
            <span class="text-white font-bold">{{ course.averageAttendanceImportance.toFixed(1) }}</span>
          </div>
        </div>
      </div>
      
      <!-- Top 3 Tags -->
      <div v-if="topTags.length > 0" class="mt-3 flex flex-wrap gap-1.5">
        <span
          v-for="tag in topTags"
          :key="tag.id"
          :class="getTagBgColor(tag.id)"
          class="group inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-bold text-white border transition-all duration-200 hover:px-3 cursor-pointer"
        >
          <span class="text-sm">{{ getTagEmoji(tag.id) }}</span>
          <span class="hidden group-hover:inline">{{ getTagLabel(tag.id) }}</span>
          <span>{{ tag.count }}</span>
        </span>
      </div>
    </div>

    <div class="space-y-2 text-sm text-white/80">
      <div class="flex items-center gap-2">
        <span class="text-white/60">📚</span>
        <span>{{ course.department }}</span>
      </div>
      <div v-if="course.credits" class="flex items-center gap-2">
        <span class="text-white/60">🎯</span>
        <span>{{ course.credits }} créditos</span>
      </div>
      <div v-if="course.professors && course.professors.length > 0" class="flex items-center gap-2">
        <span class="text-white/60">👨‍🏫</span>
        <span>{{ course.professors.slice(0, 2).join(', ') }}{{ course.professors.length > 2 ? '...' : '' }}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-white/60">💬</span>
        <span>{{ course.totalReviews }} {{ course.totalReviews === 1 ? 'reseña' : 'reseñas' }}</span>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Course } from '~~/types/course'
import { REVIEW_TAGS } from '~~/types/review'

const props = defineProps<{
  course: Course
}>()

// Auth and favorites
const { isAuthenticated } = useAuth()
const { isFavorited, toggleFavorite } = useFavorites()
const favoriteLoading = ref(false)

// Handle favorite toggle
const handleToggleFavorite = async () => {
  favoriteLoading.value = true
  try {
    await toggleFavorite(props.course.id)
  } catch (error) {
    console.error('Error toggling favorite:', error)
  } finally {
    favoriteLoading.value = false
  }
}

// Get top 3 most common tags
const topTags = computed(() => {
  if (!props.course.tagStatistics) return []
  
  // Convert to array and sort by count
  const tagArray = Object.entries(props.course.tagStatistics)
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3) // Get top 3
  
  return tagArray
})

// Helper functions for tags
const getTagLabel = (tagId: string): string => {
  const tag = REVIEW_TAGS.find(t => t.id === tagId)
  return tag?.label || tagId
}

const getTagEmoji = (tagId: string): string => {
  const tag = REVIEW_TAGS.find(t => t.id === tagId)
  return tag?.emoji || ''
}

const getTagBgColor = (tagId: string): string => {
  const colorMap: Record<string, string> = {
    'carga-alta': 'bg-red-500/30 border-red-400/50',
    'profesor-bueno': 'bg-green-500/30 border-green-400/50',
    'ramo-entretenido': 'bg-purple-500/30 border-purple-400/50',
    'asistencia-obligatoria': 'bg-orange-500/30 border-orange-400/50',
    'evaluaciones-justas': 'bg-blue-500/30 border-blue-400/50',
    'material-util': 'bg-yellow-500/30 border-yellow-400/50'
  }
  return colorMap[tagId] || 'bg-white/10 border-white/20'
}
</script>
