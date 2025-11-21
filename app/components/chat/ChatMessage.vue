<template>
  <div 
    class="flex gap-3 mb-4"
    :class="message.role === 'user' ? 'justify-end' : 'justify-start'"
  >
    <!-- Assistant Avatar -->
    <div 
      v-if="message.role === 'assistant'"
      class="flex-shrink-0 w-10 h-10 bg-uc-blue rounded-full flex items-center justify-center text-white font-bold"
    >
      🤖
    </div>

    <!-- Message Bubble -->
    <div 
      class="max-w-[75%] rounded-2xl px-4 py-3"
      :class="message.role === 'user' 
        ? 'bg-uc-blue text-white' 
        : 'bg-white/10 text-white border border-white/20'"
    >
      <p class="leading-relaxed whitespace-pre-wrap">{{ message.content }}</p>
      <p class="text-xs opacity-70 mt-1">
        {{ formatTime(message.timestamp) }}
      </p>
    </div>

    <!-- User Avatar -->
    <div 
      v-if="message.role === 'user'"
      class="flex-shrink-0 w-10 h-10 bg-white rounded-full flex items-center justify-center text-uc-blue font-bold"
    >
      👤
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ChatMessage } from '~/types/chat'

defineProps<{
  message: ChatMessage
}>()

const formatTime = (timestamp: any) => {
  if (!timestamp) return ''
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  return new Intl.DateTimeFormat('es-CL', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}
</script>
