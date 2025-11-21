import OpenAI from 'openai'
import { firestoreDb } from '../../lib/firebase'
import { FieldValue } from 'firebase-admin/firestore'
import type { ReviewsUCUser } from '../../../types/user'

export default defineEventHandler(async (event) => {
  try {
    const user = event.context.user as ReviewsUCUser | null
    if (!user || !user.uid) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Debes iniciar sesión para usar el chat'
      })
    }

    const config = useRuntimeConfig()
    const { message, conversationId } = await readBody(event)

    if (!message) {
      throw createError({
        statusCode: 400,
        statusMessage: 'El mensaje es requerido'
      })
    }

    // Initialize OpenAI
    const openai = new OpenAI({
      apiKey: config.openaiApiKey
    })

    // System prompt for the chatbot
    const systemPrompt = `Eres un asistente especializado de Reviews UC, una plataforma de reseñas de cursos de Ingeniería de la Pontificia Universidad Católica de Chile.

Tu objetivo es ayudar a los estudiantes a:
1. Encontrar información sobre cursos basándote en las reseñas que existen en la plataforma
2. Recomendar cursos según sus preferencias (carga académica, calidad docente, etc.)
3. Responder preguntas sobre la plataforma y cómo usarla
4. Proporcionar consejos generales sobre inscripción de cursos

Debes:
- Ser amigable y usar un tono informal chileno (tutear)
- Ser conciso pero informativo
- Basar tus recomendaciones en datos reales de reseñas cuando sea posible
- Si no tienes información específica sobre un curso, ser honesto al respecto
- Animar a los usuarios a escribir reseñas para ayudar a otros estudiantes

IMPORTANTE: Actualmente estás en modo MVP con datos limitados. Si te preguntan por un curso que no conoces, sugiere al usuario buscar en la plataforma o escribir la primera reseña.`

    // Get conversation history (limit to last 10 messages for context)
    let conversationHistory: any[] = []
    let finalConversationId = conversationId

    if (conversationId) {
      const convDoc = await firestoreDb
        .collection('chatConversations')
        .doc(`${user.uid}:${conversationId}`)
        .get()

      if (convDoc.exists) {
        const data = convDoc.data()!
        conversationHistory = (data.messages || []).slice(-10)
      }
    } else {
      // Create new conversation ID
      finalConversationId = Date.now().toString()
    }

    // Build messages array for OpenAI
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map((msg: any) => ({
        role: msg.role,
        content: msg.content
      })),
      { role: 'user', content: message }
    ]

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages as any,
      temperature: 0.7,
      max_tokens: 500
    })

    const assistantMessage = completion.choices[0].message.content || 'Lo siento, no pude generar una respuesta.'

    // Save conversation to Firestore
    const convRef = firestoreDb.collection('chatConversations').doc(`${user.uid}:${finalConversationId}`)
    const convSnap = await convRef.get()

    if (!convSnap.exists) {
      await convRef.set({
        userId: user.uid,
        conversationId: finalConversationId,
        messages: [
          {
            role: 'user',
            content: message,
            timestamp: FieldValue.serverTimestamp()
          },
          {
            role: 'assistant',
            content: assistantMessage,
            timestamp: FieldValue.serverTimestamp()
          }
        ],
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      })
    } else {
      await convRef.update({
        messages: FieldValue.arrayUnion(
          {
            role: 'user',
            content: message,
            timestamp: FieldValue.serverTimestamp()
          },
          {
            role: 'assistant',
            content: assistantMessage,
            timestamp: FieldValue.serverTimestamp()
          }
        ),
        updatedAt: FieldValue.serverTimestamp()
      })
    }

    return {
      success: true,
      message: assistantMessage,
      conversationId: finalConversationId
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Error in chat:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Error al procesar el mensaje'
    })
  }
})
