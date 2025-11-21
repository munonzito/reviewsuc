<template>
  <div class="bg-gradient-to-br from-gradient-start to-gradient-end min-h-screen">
    <div class="max-w-5xl mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-6 text-center">
        <h1 class="text-4xl font-bold text-white mb-2">Asistente IA Reviews UC</h1>
        <p class="text-white/80">
          Pregunta lo que quieras sobre cursos de Ingeniería UC
        </p>
      </div>

      <!-- Chat Container -->
      <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl overflow-hidden" style="height: calc(100vh - 250px); min-height: 500px;">
        <ChatInterface />
      </div>

      <!-- Info Footer -->
      <div class="mt-4 text-center">
        <p class="text-white/60 text-sm">
          💡 Este asistente usa IA y puede cometer errores. Siempre verifica la información en las reseñas.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ChatInterface from '~/components/chat/ChatInterface.vue'

definePageMeta({
  middleware: ['auth']
})

useHead({
  title: 'Asistente IA',
  meta: [
    { name: 'description', content: 'Pregunta al asistente IA sobre cursos de Ingeniería UC' }
  ]
})
</script>
