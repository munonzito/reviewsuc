<template>
  <div class="flex flex-col h-full">
    <!-- Messages Container -->
    <div 
      ref="messagesContainer"
      class="flex-1 overflow-y-auto p-6 space-y-4"
    >
      <!-- Welcome Message -->
      <div v-if="messages.length === 0" class="text-center py-12">
        <div class="text-6xl mb-4">🤖</div>
        <h3 class="text-2xl font-bold text-white mb-2">Asistente Reviews UC</h3>
        <p class="text-white/80 mb-6 max-w-md mx-auto">
          Hola! Soy tu asistente virtual. Puedo ayudarte a encontrar información sobre cursos, 
          recomendar asignaturas según tus preferencias, y responder tus dudas sobre la plataforma.
        </p>
        <div class="flex flex-wrap gap-2 justify-center max-w-2xl mx-auto">
          <button
            v-for="suggestion in suggestions"
            :key="suggestion"
            @click="sendSuggestion(suggestion)"
            class="bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm px-4 py-2 rounded-full transition-colors duration-200"
          >
            {{ suggestion }}
          </button>
        </div>
      </div>

      <!-- Messages -->
      <ChatMessage
        v-for="(message, index) in messages"
        :key="index"
        :message="message"
      />

      <!-- Loading Indicator -->
      <div v-if="loading" class="flex gap-3 mb-4">
        <div class="flex-shrink-0 w-10 h-10 bg-uc-blue rounded-full flex items-center justify-center text-white">
          🤖
        </div>
        <div class="bg-white/10 border border-white/20 rounded-2xl px-4 py-3">
          <div class="flex gap-1">
            <div class="w-2 h-2 bg-white/60 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
            <div class="w-2 h-2 bg-white/60 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
            <div class="w-2 h-2 bg-white/60 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Input Area -->
    <div class="border-t border-white/10 p-4 bg-white/5">
      <form @submit.prevent="handleSend" class="flex gap-3">
        <input
          v-model="inputMessage"
          type="text"
          placeholder="Escribe tu pregunta..."
          :disabled="loading"
          class="flex-1 bg-white/20 placeholder-white/50 text-white rounded-full py-3 px-6 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow disabled:opacity-50"
        />
        <button
          type="submit"
          :disabled="loading || !inputMessage.trim()"
          class="bg-uc-blue hover:bg-uc-light-blue text-white font-bold px-6 py-3 rounded-full transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
        >
          Enviar
        </button>
      </form>

      <!-- Error Message -->
      <div v-if="error" class="mt-3 bg-error-red/20 border border-error-red rounded-lg p-3 text-white text-sm">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import ChatMessage from './ChatMessage.vue'

const { messages, loading, error, sendMessage } = useChat()

const inputMessage = ref('')
const conversationId = ref<string | undefined>(undefined)
const messagesContainer = ref<HTMLElement | null>(null)

const suggestions = [
  '¿Qué curso me recomiendas con baja carga académica?',
  '¿Cuáles son los cursos mejor evaluados?',
  'Dame información sobre Programación Avanzada',
  '¿Cómo puedo escribir una reseña?'
]

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const handleSend = async () => {
  if (!inputMessage.value.trim() || loading.value) return

  const message = inputMessage.value
  inputMessage.value = ''

  const result = await sendMessage(message, conversationId.value)
  if (result.success) {
    conversationId.value = result.conversationId
  }

  scrollToBottom()
}

const sendSuggestion = (suggestion: string) => {
  inputMessage.value = suggestion
  handleSend()
}

// Scroll to bottom when messages change
watch(messages, () => {
  scrollToBottom()
}, { deep: true })
</script>
