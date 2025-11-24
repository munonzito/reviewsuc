<template>
  <div class="flex flex-col h-full relative bg-transparent">
    <!-- Messages Container -->
    <div 
      ref="messagesContainer"
      class="flex-1 overflow-y-auto pb-32 scroll-smooth"
    >
      <div class="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-8">
        <!-- Welcome Message -->
        <div v-if="messages.length === 0" class="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div class="w-20 h-20 mb-6 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-xl transform hover:scale-105 transition-transform duration-300 border border-white/30">
            <span class="text-4xl">🤖</span>
          </div>
          <h3 class="text-2xl sm:text-3xl font-bold text-white mb-3">Asistente Reviews UC</h3>
          <p class="text-white/90 text-base sm:text-lg mb-12 max-w-md leading-relaxed">
            ¿En qué puedo ayudarte hoy con tus cursos de Ingeniería?
          </p>
          
          <!-- Suggestion Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
            <button
              v-for="suggestion in suggestions"
              :key="suggestion"
              @click="sendSuggestion(suggestion)"
              class="text-left p-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 transition-all duration-200 group backdrop-blur-md shadow-sm hover:shadow-md"
            >
              <span class="text-white/90 text-sm font-medium group-hover:text-white">{{ suggestion }}</span>
            </button>
          </div>
        </div>

        <!-- Messages -->
        <div class="space-y-6 pb-4">
          <ChatMessage
            v-for="(message, index) in messages"
            :key="index"
            :message="message"
          />
          
          <!-- Loading Indicator -->
          <div v-if="loading" class="flex gap-4 items-start animate-pulse">
            <div class="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 border border-white/30">
              <span class="text-sm">🤖</span>
            </div>
            <div class="flex items-center gap-1 pt-2">
              <div class="w-2 h-2 bg-white rounded-full animate-bounce" style="animation-delay: 0ms"></div>
              <div class="w-2 h-2 bg-white rounded-full animate-bounce" style="animation-delay: 150ms"></div>
              <div class="w-2 h-2 bg-white rounded-full animate-bounce" style="animation-delay: 300ms"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Input Area -->
    <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-uc-blue/90 via-uc-blue/50 to-transparent pt-10 pb-6 px-4">
      <div class="max-w-3xl mx-auto">
        <div class="relative">
          <form @submit.prevent="handleSend" class="relative flex items-end gap-2 bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 focus-within:border-white/40 focus-within:ring-1 focus-within:ring-white/30 shadow-xl transition-all duration-200">
            <input
              v-model="inputMessage"
              type="text"
              placeholder="Escribe un mensaje..."
              :disabled="loading"
              class="w-full bg-transparent text-white placeholder-white/60 border-none focus:ring-0 py-4 pl-6 pr-14 min-h-[56px] max-h-32 resize-none rounded-3xl"
            />
            <button
              type="submit"
              :disabled="loading || !inputMessage.trim()"
              class="absolute right-2 bottom-2 p-2 rounded-full bg-uc-yellow text-uc-blue hover:bg-yellow-400 disabled:bg-white/20 disabled:text-white/40 transition-all duration-200 flex-shrink-0 shadow-lg transform hover:scale-105 disabled:scale-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5">
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
              </svg>
            </button>
          </form>
          
          <!-- Disclaimer -->
          <div class="text-center mt-3">
            <p class="text-xs text-white/60 font-medium">
              Asistente Reviews UC puede cometer errores. Considera verificar la información importante.
            </p>
          </div>
        </div>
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
  '🎓 Recomienda cursos fáciles',
  '📚 Busca cursos de programación',
  '💬 ¿Qué opinan de IIC2233?',
  '⭐ Cursos con mejor calidad docente'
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
