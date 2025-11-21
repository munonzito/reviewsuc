<template>
  <NuxtLink 
    :to="`/cursos/${course.id}`"
    class="block bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 hover:bg-white/15 transition-all duration-300 hover:scale-105 hover:shadow-xl"
  >
    <div class="flex items-start justify-between mb-4">
      <div class="flex-1">
        <h3 class="text-xl font-bold text-white mb-1">{{ course.name }}</h3>
        <p class="text-uc-yellow font-semibold text-sm">{{ course.code }}</p>
      </div>
      <div v-if="course.averageRating > 0" class="flex items-center gap-1 bg-uc-yellow/20 px-3 py-1 rounded-full">
        <span class="text-yellow-300 text-lg">⭐</span>
        <span class="text-white font-bold">{{ course.averageRating.toFixed(1) }}</span>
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
import type { Course } from '~/types/course'

defineProps<{
  course: Course
}>()
</script>
