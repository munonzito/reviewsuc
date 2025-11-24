<template>
  <div class="bg-white/5 border border-white/10 rounded-xl p-6">
    <!-- Header -->
    <div class="flex items-start justify-between mb-4">
      <div class="flex-1">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-white font-semibold">
            {{ review.isAnonymous ? 'Anónimo' : 'Estudiante UC' }}
          </span>
          <span class="text-white/50 text-sm">
            • {{ formatDate(review.createdAt) }}
          </span>
        </div>
        <div v-if="review.professor || review.semester" class="flex items-center gap-3 text-sm text-white/70">
          <span v-if="review.professor">👨‍🏫 {{ review.professor }}</span>
          <span v-if="review.semester">📅 {{ review.semester }}</span>
        </div>
      </div>

      <!-- Average Rating -->
      <div class="bg-uc-yellow/20 px-4 py-2 rounded-lg">
        <div class="flex items-center gap-1">
          <span class="text-uc-yellow text-xl">⭐</span>
          <span class="text-white font-bold text-lg">{{ averageRating.toFixed(1) }}</span>
        </div>
      </div>
    </div>

    <!-- Ratings Grid -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
      <div class="bg-white/5 rounded-lg p-3">
        <p class="text-white/60 text-xs mb-1">Carga</p>
        <div class="flex items-center gap-1">
          <span class="text-white font-bold">{{ review.academicLoad }}/5</span>
          <span class="text-xs text-white font-bold">{{ getRatingLabel(review.academicLoad, 'load') }}</span>
        </div>
      </div>

      <div class="bg-white/5 rounded-lg p-3">
        <p class="text-white/60 text-xs mb-1">Docencia</p>
        <div class="flex items-center gap-1">
          <span class="text-white font-bold">{{ review.teachingQuality }}/5</span>
          <span class="text-xs text-white font-bold">{{ getRatingLabel(review.teachingQuality, 'quality') }}</span>
        </div>
      </div>

      <div class="bg-white/5 rounded-lg p-3">
        <p class="text-white/60 text-xs mb-1">Relevancia</p>
        <div class="flex items-center gap-1">
          <span class="text-white font-bold">{{ review.contentRelevance }}/5</span>
          <span class="text-xs text-white font-bold">{{ getRatingLabel(review.contentRelevance, 'relevance') }}</span>
        </div>
      </div>

      <div class="bg-white/5 rounded-lg p-3">
        <p class="text-white/60 text-xs mb-1">Asistencia</p>
        <div class="flex items-center gap-1">
          <span class="text-white font-bold">{{ review.attendanceImportance }}/5</span>
          <span class="text-xs text-white font-bold">{{ getRatingLabel(review.attendanceImportance, 'attendance') }}</span>
        </div>
      </div>
    </div>

    <!-- Comment -->
    <div class="mb-4">
      <p class="text-white/90 leading-relaxed">{{ review.comment }}</p>
    </div>

    <!-- Tags -->
    <div v-if="review.tags && review.tags.length > 0" class="mb-4">
      <div class="flex flex-wrap gap-2">
        <span
          v-for="tagId in review.tags"
          :key="tagId"
          :class="getTagStyle(tagId)"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white border transition-all duration-200 hover:scale-105"
        >
          <span>{{ getTagEmoji(tagId) }}</span>
          <span>{{ getTagLabel(tagId) }}</span>
        </span>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex items-center justify-between pt-4 border-t border-white/10">
      <div class="flex items-center gap-4">
        <!-- Helpful Button -->
        <button
          @click="handleVote('helpful')"
          :disabled="votingLoading"
          class="group flex items-center gap-2 text-white/70 hover:text-preuai-green transition-all duration-200 disabled:opacity-50 relative"
          :class="{ 
            'text-preuai-green font-semibold': hasVoted === 'helpful',
            'scale-95': votingLoading && currentVote === 'helpful'
          }"
        >
          <span 
            class="text-xl transition-transform duration-200"
            :class="{ 
              'scale-125 animate-bounce': hasVoted === 'helpful',
              'group-hover:scale-110': hasVoted !== 'helpful'
            }"
          >
            👍
          </span>
          <span class="text-sm transition-all duration-200">
            Útil (<span 
              class="inline-block transition-all duration-300"
              :class="{ 'font-bold text-preuai-green': voteAnimation === 'helpful' }"
            >{{ displayHelpfulVotes }}</span>)
          </span>
          
          <!-- Success animation (+1) -->
          <span 
            v-if="voteAnimation === 'helpful'"
            class="absolute -top-6 left-1/2 transform -translate-x-1/2 text-preuai-green text-xs font-bold animate-ping"
          >
            +1
          </span>
          
          <!-- Decrement animation (-1) when removing vote -->
          <span 
            v-if="voteDecrementAnimation === 'helpful'"
            class="absolute -top-6 left-1/2 transform -translate-x-1/2 text-red-400 text-xs font-bold animate-pulse"
          >
            -1
          </span>
        </button>

        <!-- Not Helpful Button -->
        <button
          @click="handleVote('not_helpful')"
          :disabled="votingLoading"
          class="group flex items-center gap-2 text-white/70 hover:text-preuai-red transition-all duration-200 disabled:opacity-50 relative"
          :class="{ 
            'text-preuai-red font-semibold': hasVoted === 'not_helpful',
            'scale-95': votingLoading && currentVote === 'not_helpful'
          }"
        >
          <span 
            class="text-xl transition-transform duration-200"
            :class="{ 
              'scale-125 animate-bounce': hasVoted === 'not_helpful',
              'group-hover:scale-110': hasVoted !== 'not_helpful'
            }"
          >
            👎
          </span>
          <span class="text-sm transition-all duration-200">
            No útil (<span 
              class="inline-block transition-all duration-300"
              :class="{ 'font-bold text-preuai-red': voteAnimation === 'not_helpful' }"
            >{{ displayNotHelpfulVotes }}</span>)
          </span>
          
          <!-- Success animation (+1) -->
          <span 
            v-if="voteAnimation === 'not_helpful'"
            class="absolute -top-6 left-1/2 transform -translate-x-1/2 text-preuai-red text-xs font-bold animate-ping"
          >
            +1
          </span>
          
          <!-- Decrement animation (-1) when removing vote -->
          <span 
            v-if="voteDecrementAnimation === 'not_helpful'"
            class="absolute -top-6 left-1/2 transform -translate-x-1/2 text-red-400 text-xs font-bold animate-pulse"
          >
            -1
          </span>
        </button>
      </div>

      <!-- Report Button -->
      <button
        @click="showReportModal = true"
        class="text-white/50 hover:text-white/80 text-sm transition-colors duration-200"
      >
        🚩 Reportar
      </button>
    </div>

    <!-- Report Modal (simple version) -->
    <div v-if="showReportModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" @click.self="showReportModal = false">
      <div class="bg-gradient-to-br from-gradient-start to-gradient-end rounded-2xl p-6 max-w-md w-full">
        <h3 class="text-xl font-bold text-white mb-4">Reportar Reseña</h3>
        <p class="text-white/80 mb-4 text-sm">¿Por qué deseas reportar esta reseña?</p>
        
        <select
          v-model="reportReason"
          class="w-full bg-white/20 text-white rounded-lg p-3 mb-4 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow"
        >
          <option value="" disabled class="bg-uc-blue">Selecciona una razón</option>
          <option value="spam" class="bg-uc-blue">Spam o contenido irrelevante</option>
          <option value="offensive" class="bg-uc-blue">Contenido ofensivo</option>
          <option value="false" class="bg-uc-blue">Información falsa</option>
          <option value="other" class="bg-uc-blue">Otro</option>
        </select>

        <textarea
          v-model="reportDescription"
          rows="3"
          placeholder="Descripción adicional (opcional)"
          class="w-full bg-white/20 placeholder-white/50 text-white rounded-lg p-3 mb-4 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow resize-none"
        ></textarea>

        <div class="flex gap-3">
          <button
            @click="handleReport"
            :disabled="!reportReason || reportingLoading"
            class="flex-1 bg-uc-blue hover:bg-uc-light-blue text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50"
          >
            {{ reportingLoading ? 'Enviando...' : 'Enviar Reporte' }}
          </button>
          <button
            @click="showReportModal = false"
            class="bg-white/10 hover:bg-white/20 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Review } from '~~/types/review'
import { REVIEW_TAGS } from '~~/types/review'

const props = defineProps<{
  review: Review
}>()

const { voteReview, reportReview } = useReviews()
const { formatDate } = useDateFormat()

const votingLoading = ref(false)
const reportingLoading = ref(false)
const showReportModal = ref(false)
const reportReason = ref('')
const reportDescription = ref('')
const hasVoted = ref<'helpful' | 'not_helpful' | null>(null)
const currentVote = ref<'helpful' | 'not_helpful' | null>(null)
const voteAnimation = ref<'helpful' | 'not_helpful' | null>(null)
const voteDecrementAnimation = ref<'helpful' | 'not_helpful' | null>(null)

// Optimistic UI: display vote counts that update immediately
const displayHelpfulVotes = ref(props.review.helpfulVotes)
const displayNotHelpfulVotes = ref(props.review.notHelpfulVotes)

// Watch for prop changes to sync display counts
watch(() => props.review.helpfulVotes, (newVal) => {
  displayHelpfulVotes.value = newVal
})
watch(() => props.review.notHelpfulVotes, (newVal) => {
  displayNotHelpfulVotes.value = newVal
})

const averageRating = computed(() => {
  const { academicLoad, teachingQuality, contentRelevance, attendanceImportance } = props.review
  return (academicLoad + teachingQuality + contentRelevance + attendanceImportance) / 4
})

const getRatingLabel = (rating: number, type: string) => {
  const labels = {
    load: ['Muy liviano', 'Liviano', 'Moderado', 'Pesado', 'Muy pesado'],
    quality: ['Muy mala', 'Mala', 'Regular', 'Buena', 'Excelente'],
    relevance: ['Poco relevante', 'Algo relevante', 'Relevante', 'Muy relevante', 'Fundamental'],
    attendance: ['No necesario', 'Poco importante', 'Moderado', 'Importante', 'Fundamental']
  }
  return labels[type][rating - 1] || ''
}

// Tag helper functions
const getTagLabel = (tagId: string): string => {
  const tag = REVIEW_TAGS.find(t => t.id === tagId)
  return tag?.label || tagId
}

const getTagEmoji = (tagId: string): string => {
  const tag = REVIEW_TAGS.find(t => t.id === tagId)
  return tag?.emoji || ''
}

const getTagStyle = (tagId: string): string => {
  const tag = REVIEW_TAGS.find(t => t.id === tagId)
  // Return just the background color - text is now white bold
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

const handleVote = async (vote: 'helpful' | 'not_helpful') => {
  // Prevent double voting
  if (votingLoading.value) return
  
  votingLoading.value = true
  currentVote.value = vote
  
  // Store previous state for rollback
  const previousVote = hasVoted.value
  const previousHelpfulVotes = displayHelpfulVotes.value
  const previousNotHelpfulVotes = displayNotHelpfulVotes.value
  
  // Optimistic update
  const isUnvoting = hasVoted.value === vote
  
  if (isUnvoting) {
    // Remove vote (clicking same button)
    hasVoted.value = null
    if (vote === 'helpful') {
      displayHelpfulVotes.value = Math.max(0, displayHelpfulVotes.value - 1)
    } else {
      displayNotHelpfulVotes.value = Math.max(0, displayNotHelpfulVotes.value - 1)
    }
    
    // Show decrement animation
    voteDecrementAnimation.value = vote
    setTimeout(() => {
      voteDecrementAnimation.value = null
    }, 1000)
  } else {
    // Change or add vote
    const wasVoted = hasVoted.value
    
    if (hasVoted.value === 'helpful') {
      displayHelpfulVotes.value = Math.max(0, displayHelpfulVotes.value - 1)
      // Show -1 on the old vote
      voteDecrementAnimation.value = 'helpful'
    } else if (hasVoted.value === 'not_helpful') {
      displayNotHelpfulVotes.value = Math.max(0, displayNotHelpfulVotes.value - 1)
      // Show -1 on the old vote
      voteDecrementAnimation.value = 'not_helpful'
    }
    
    hasVoted.value = vote
    if (vote === 'helpful') {
      displayHelpfulVotes.value++
    } else {
      displayNotHelpfulVotes.value++
    }
    
    // Show +1 animation on the new vote
    voteAnimation.value = vote
    
    // Clear both animations after 1 second
    setTimeout(() => {
      voteAnimation.value = null
      voteDecrementAnimation.value = null
    }, 1000)
  }
  
  // Send request to backend
  const result = await voteReview(props.review.id, vote)
  
  if (!result.success) {
    // Rollback on error
    hasVoted.value = previousVote
    displayHelpfulVotes.value = previousHelpfulVotes
    displayNotHelpfulVotes.value = previousNotHelpfulVotes
    voteAnimation.value = null
    voteDecrementAnimation.value = null
    
    // Show error message
    console.error('Error voting:', result.error)
    // TODO: Show toast notification
  }
  
  votingLoading.value = false
  currentVote.value = null
}

const handleReport = async () => {
  if (!reportReason.value) return
  
  reportingLoading.value = true
  const result = await reportReview(props.review.id, reportReason.value, reportDescription.value)
  
  if (result.success) {
    showReportModal.value = false
    reportReason.value = ''
    reportDescription.value = ''
    // Show success message
  }
  
  reportingLoading.value = false
}
</script>
