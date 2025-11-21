import type { ChatMessage, ChatResponse } from '~/types/chat'

export const useChat = () => {
  const messages = useState<ChatMessage[]>('chatMessages', () => [])
  const loading = useState('chatLoading', () => false)
  const error = useState<string | null>('chatError', () => null)

  const sendMessage = async (message: string, conversationId?: string) => {
    loading.value = true
    error.value = null

    // Add user message to UI immediately
    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date() as any
    }
    messages.value.push(userMessage)

    try {
      const response = await $fetch<ChatResponse>('/api/chat', {
        method: 'POST',
        body: { message, conversationId }
      })

      // Add assistant response to UI
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response.message,
        timestamp: new Date() as any
      }
      messages.value.push(assistantMessage)

      return {
        success: true,
        conversationId: response.conversationId
      }
    } catch (e: any) {
      error.value = e.data?.statusMessage || e.message || 'Error al enviar el mensaje'
      console.error('Error sending message:', e)
      // Remove the user message on error
      messages.value.pop()
      return {
        success: false,
        error: error.value
      }
    } finally {
      loading.value = false
    }
  }

  const clearMessages = () => {
    messages.value = []
  }

  return {
    messages,
    loading,
    error,
    sendMessage,
    clearMessages
  }
}
