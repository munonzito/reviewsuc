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
          <span class="text-xs">{{ getRatingLabel(review.academicLoad, 'load') }}</span>
        </div>
      </div>

      <div class="bg-white/5 rounded-lg p-3">
        <p class="text-white/60 text-xs mb-1">Docencia</p>
        <div class="flex items-center gap-1">
          <span class="text-white font-bold">{{ review.teachingQuality }}/5</span>
          <span class="text-xs">{{ getRatingLabel(review.teachingQuality, 'quality') }}</span>
        </div>
      </div>

      <div class="bg-white/5 rounded-lg p-3">
        <p class="text-white/60 text-xs mb-1">Relevancia</p>
        <div class="flex items-center gap-1">
          <span class="text-white font-bold">{{ review.contentRelevance }}/5</span>
          <span class="text-xs">{{ getRatingLabel(review.contentRelevance, 'relevance') }}</span>
        </div>
      </div>

      <div class="bg-white/5 rounded-lg p-3">
        <p class="text-white/60 text-xs mb-1">Asistencia</p>
        <div class="flex items-center gap-1">
          <span class="text-white font-bold">{{ review.attendanceImportance }}/5</span>
          <span class="text-xs">{{ getRatingLabel(review.attendanceImportance, 'attendance') }}</span>
        </div>
      </div>
    </div>

    <!-- Comment -->
    <div class="mb-4">
      <p class="text-white/90 leading-relaxed">{{ review.comment }}</p>
    </div>

    <!-- Actions -->
    <div class="flex items-center justify-between pt-4 border-t border-white/10">
      <div class="flex items-center gap-4">
        <!-- Helpful Button -->
        <button
          @click="handleVote('helpful')"
          :disabled="votingLoading"
          class="flex items-center gap-2 text-white/70 hover:text-preuai-green transition-colors duration-200 disabled:opacity-50"
          :class="{ 'text-preuai-green': hasVoted === 'helpful' }"
        >
          <span>👍</span>
          <span class="text-sm">Útil ({{ review.helpfulVotes }})</span>
        </button>

        <!-- Not Helpful Button -->
        <button
          @click="handleVote('not_helpful')"
          :disabled="votingLoading"
          class="flex items-center gap-2 text-white/70 hover:text-preuai-red transition-colors duration-200 disabled:opacity-50"
          :class="{ 'text-preuai-red': hasVoted === 'not_helpful' }"
        >
          <span>👎</span>
          <span class="text-sm">No útil ({{ review.notHelpfulVotes }})</span>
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
import type { Review } from '~/types/review'

const props = defineProps<{
  review: Review
}>()

const { voteReview, reportReview } = useReviews()

const votingLoading = ref(false)
const reportingLoading = ref(false)
const showReportModal = ref(false)
const reportReason = ref('')
const reportDescription = ref('')
const hasVoted = ref<'helpful' | 'not_helpful' | null>(null)

const averageRating = computed(() => {
  const { academicLoad, teachingQuality, contentRelevance, attendanceImportance } = props.review
  return (academicLoad + teachingQuality + contentRelevance + attendanceImportance) / 4
})

const formatDate = (timestamp: any) => {
  if (!timestamp) return ''
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  return new Intl.DateTimeFormat('es-CL', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)
}

const getRatingLabel = (rating: number, type: string) => {
  const labels = {
    load: ['Muy liviano', 'Liviano', 'Moderado', 'Pesado', 'Muy pesado'],
    quality: ['Muy mala', 'Mala', 'Regular', 'Buena', 'Excelente'],
    relevance: ['Poco relevante', 'Algo relevante', 'Relevante', 'Muy relevante', 'Fundamental'],
    attendance: ['No necesario', 'Poco importante', 'Moderado', 'Importante', 'Fundamental']
  }
  return labels[type][rating - 1] || ''
}

const handleVote = async (vote: 'helpful' | 'not_helpful') => {
  votingLoading.value = true
  const result = await voteReview(props.review.id, vote)
  
  if (result.success) {
    // Toggle vote if same, otherwise update
    hasVoted.value = hasVoted.value === vote ? null : vote
    // Note: In a real app, you'd want to refresh the review or update counts locally
  }
  
  votingLoading.value = false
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
