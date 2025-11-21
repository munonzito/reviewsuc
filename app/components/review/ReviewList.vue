<template>
  <div>
    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="text-white">
        <svg class="animate-spin h-8 w-8 mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p class="text-sm text-white/70">Cargando reseñas...</p>
      </div>
    </div>

    <!-- Reviews List -->
    <div v-else-if="reviews && reviews.length > 0" class="space-y-4">
      <ReviewCard
        v-for="review in reviews"
        :key="review.id"
        :review="review"
      />
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-12">
      <div class="text-6xl mb-4">📝</div>
      <h3 class="text-xl font-bold text-white mb-2">Aún no hay reseñas</h3>
      <p class="text-white/80">Sé el primero en compartir tu experiencia con este curso</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import ReviewCard from './ReviewCard.vue'
import type { Review } from '~/types/review'

defineProps<{
  reviews: Review[]
  loading: boolean
}>()
</script>
