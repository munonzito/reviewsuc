<template>
  <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
    <h3 class="text-2xl font-bold text-white mb-6">Escribir Reseña</h3>

    <form @submit.prevent="handleSubmit">
      <!-- Ratings Section -->
      <div class="space-y-6 mb-6">
        <div>
          <label class="block text-white font-semibold mb-2">
            Carga Académica <span class="text-uc-yellow">*</span>
          </label>
          <p class="text-white/70 text-sm mb-2">¿Qué tan demandante es el curso en tiempo y esfuerzo?</p>
          <RatingStars v-model="formData.academicLoad" />
          <p class="text-white/50 text-xs mt-1">1 = Muy liviano, 5 = Muy pesado</p>
        </div>

        <div>
          <label class="block text-white font-semibold mb-2">
            Calidad de Docencia <span class="text-uc-yellow">*</span>
          </label>
          <p class="text-white/70 text-sm mb-2">¿Qué tan buena es la calidad de enseñanza?</p>
          <RatingStars v-model="formData.teachingQuality" />
          <p class="text-white/50 text-xs mt-1">1 = Muy mala, 5 = Excelente</p>
        </div>

        <div>
          <label class="block text-white font-semibold mb-2">
            Relevancia de Contenidos <span class="text-uc-yellow">*</span>
          </label>
          <p class="text-white/70 text-sm mb-2">¿Qué tan útiles y relevantes son los contenidos?</p>
          <RatingStars v-model="formData.contentRelevance" />
          <p class="text-white/50 text-xs mt-1">1 = Poco relevante, 5 = Muy relevante</p>
        </div>

        <div>
          <label class="block text-white font-semibold mb-2">
            Importancia de Asistencia <span class="text-uc-yellow">*</span>
          </label>
          <p class="text-white/70 text-sm mb-2">¿Qué tan importante es asistir a clases?</p>
          <RatingStars v-model="formData.attendanceImportance" />
          <p class="text-white/50 text-xs mt-1">1 = No necesario, 5 = Fundamental</p>
        </div>
      </div>

      <!-- Comment Section -->
      <div class="mb-6">
        <label class="block text-white font-semibold mb-2">
          Comentario <span class="text-uc-yellow">*</span>
        </label>
        <textarea
          v-model="formData.comment"
          rows="6"
          placeholder="Comparte tu experiencia con el curso, qué te pareció, consejos para futuros estudiantes, etc. (mínimo 20 caracteres)"
          class="w-full bg-white/20 placeholder-white/50 text-white rounded-lg p-4 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow resize-none"
          required
        ></textarea>
        <div class="flex justify-between items-center mt-2">
          <p class="text-sm transition-colors duration-200" :class="formData.comment.length < 20 ? 'text-uc-yellow font-medium' : 'text-white/70'">
            ⚠ Mínimo 20 caracteres para publicar
          </p>
          <p class="text-sm font-bold" :class="formData.comment.length >= 20 ? 'text-success-green' : 'text-white/50'">
            {{ formData.comment.length }} / 20
          </p>
        </div>
      </div>

      <!-- Tags Section -->
      <div class="mb-6">
        <label class="block text-white font-semibold mb-2">
          Etiquetas (opcional)
        </label>
        <p class="text-white/70 text-sm mb-3">Selecciona las etiquetas que mejor describan tu experiencia</p>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
          <label
            v-for="tag in REVIEW_TAGS"
            :key="tag.id"
            class="relative cursor-pointer"
          >
            <input
              type="checkbox"
              :value="tag.id"
              v-model="formData.tags"
              class="peer sr-only"
            />
            <div 
              class="border-2 rounded-lg p-3 transition-all duration-200 hover:scale-105"
              :class="[
                formData.tags.includes(tag.id) 
                  ? getTagBgColor(tag.id) + ' border-opacity-100 ring-2 ring-white/20' 
                  : 'bg-white/5 border-white/20 hover:bg-white/10'
              ]"
            >
              <div class="flex items-center gap-2">
                <span class="text-2xl">{{ tag.emoji }}</span>
                <span class="text-sm font-bold" :class="formData.tags.includes(tag.id) ? 'text-white' : 'text-white/70'">
                  {{ tag.label }}
                </span>
              </div>
            </div>
          </label>
        </div>
      </div>

      <!-- Optional Fields -->
      <div class="grid md:grid-cols-2 gap-4 mb-6">
        <div>
          <label class="block text-white font-semibold mb-2">Profesor (opcional)</label>
          <input
            v-model="formData.professor"
            type="text"
            placeholder="Ej: Juan Pérez"
            class="w-full bg-white/20 placeholder-white/50 text-white rounded-lg p-3 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow"
          />
        </div>

        <div>
          <label class="block text-white font-semibold mb-2">Semestre (opcional)</label>
          <input
            v-model="formData.semester"
            type="text"
            placeholder="Ej: 2024-1"
            class="w-full bg-white/20 placeholder-white/50 text-white rounded-lg p-3 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow"
          />
        </div>
      </div>

      <!-- Anonymous Option -->
      <div class="mb-6">
        <label class="flex items-center gap-2 cursor-pointer">
          <input
            v-model="formData.isAnonymous"
            type="checkbox"
            class="w-5 h-5 rounded border-white/30 bg-white/20 checked:bg-uc-blue checked:border-uc-blue focus:ring-2 focus:ring-uc-yellow"
          />
          <span class="text-white">Publicar de forma anónima</span>
        </label>
      </div>

      <!-- Error Message -->
      <div v-if="errorMessage" class="mb-6 bg-error-red/20 border-2 border-error-red rounded-lg p-4 text-white">
        <p class="font-semibold mb-1">Error</p>
        <p class="text-sm">{{ errorMessage }}</p>
      </div>

      <!-- Success Message -->
      <div v-if="successMessage" class="mb-6 bg-success-green/20 border-2 border-success-green rounded-lg p-4 text-white">
        <p class="font-semibold mb-1">¡Éxito!</p>
        <p class="text-sm">{{ successMessage }}</p>
      </div>

      <!-- Actions -->
      <div class="flex gap-4">
        <button
          type="submit"
          :disabled="loading || !isFormValid"
          class="flex-1 bg-uc-blue hover:bg-uc-light-blue text-white font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
        >
          <span v-if="loading">Enviando...</span>
          <span v-else>Publicar Reseña</span>
        </button>

        <button
          type="button"
          @click="$emit('cancel')"
          class="bg-white/10 hover:bg-white/20 text-white font-medium py-3 px-6 rounded-full transition-colors duration-200"
        >
          Cancelar
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import RatingStars from './RatingStars.vue'
import type { CreateReviewRequest } from '~~/types/review'
import { REVIEW_TAGS } from '~~/types/review'

const props = defineProps<{
  courseId: string
}>()

const emit = defineEmits<{
  (e: 'success'): void
  (e: 'cancel'): void
}>()

const { createReview } = useReviews()

const formData = ref<CreateReviewRequest>({
  courseId: props.courseId,
  academicLoad: 3,
  teachingQuality: 3,
  contentRelevance: 3,
  attendanceImportance: 3,
  comment: '',
  tags: [],
  professor: '',
  semester: '',
  isAnonymous: false
})

const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const isFormValid = computed(() => {
  return formData.value.comment.length >= 20 &&
         formData.value.academicLoad >= 1 &&
         formData.value.teachingQuality >= 1 &&
         formData.value.contentRelevance >= 1 &&
         formData.value.attendanceImportance >= 1
})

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

const handleSubmit = async () => {
  if (!isFormValid.value || loading.value) return

  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  const result = await createReview(formData.value)

  if (result.success) {
    successMessage.value = '¡Reseña publicada exitosamente!'
    setTimeout(() => {
      emit('success')
    }, 1500)
  } else {
    errorMessage.value = result.error || 'Error al publicar la reseña'
  }

  loading.value = false
}
</script>
