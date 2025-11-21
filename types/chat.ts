import { Timestamp } from 'firebase-admin/firestore'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Timestamp
}

export interface ChatConversation {
  id: string                    // conversationId
  userId: string
  messages: ChatMessage[]       // Array of messages
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface ChatRequest {
  message: string
  conversationId?: string
}

export interface ChatResponse {
  success: boolean
  message: string
  conversationId: string
}
