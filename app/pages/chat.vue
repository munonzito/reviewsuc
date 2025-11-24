<template>
  <div class="bg-gradient-to-br from-gradient-start via-uc-light-blue to-gradient-end h-[calc(100vh-64px)] flex flex-col">
    <!-- Chat Container taking full available height -->
    <div class="flex-1 overflow-hidden relative">
      <ChatInterface />
    </div>
  </div>
</template>

<script setup lang="ts">
import ChatInterface from '~/components/chat/ChatInterface.vue'

definePageMeta({
  middleware: ['auth'],
  layout: 'default'
})

useHead({
  title: 'Asistente IA',
  meta: [
    { name: 'description', content: 'Pregunta al asistente IA sobre cursos de Ingeniería UC' }
  ]
})
</script>
