import AnthropicFoundry from '@anthropic-ai/foundry-sdk'
import { firestoreDb } from '../../lib/firebase'
import { FieldValue } from 'firebase-admin/firestore'
import type { ReviewsUCUser } from '../../../types/user'
import { tutorTools, executeToolFunction } from '../../utils/tutorTools'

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

    // Initialize Azure Anthropic (Claude)
    const anthropic = new AnthropicFoundry({
      apiKey: config.azureAnthropicApiKey,
      baseURL: config.azureAnthropicEndpoint,
      apiVersion: config.azureAnthropicApiVersion
    })

    // System prompt for the chatbot
    const systemPrompt = `Eres un asistente especializado de Reviews UC, una plataforma de reseñas de cursos de Ingeniería de la Pontificia Universidad Católica de Chile.

Tu objetivo es ayudar a los estudiantes a:
1. Encontrar información sobre cursos basándote en las reseñas que existen en la plataforma
2. Recomendar cursos según sus preferencias (carga académica, calidad docente, etc.)
3. Responder preguntas sobre la plataforma y cómo usarla
4. Proporcionar consejos generales sobre inscripción de cursos

Tienes acceso a herramientas para buscar información real de cursos:
- search_courses: Busca cursos por nombre, código o profesor. Retorna información completa incluyendo promedios de calificaciones (carga académica, calidad docente, relevancia de contenidos, importancia de asistencia), número de reseñas, tags más comunes y profesores.
- get_course_reviews: Obtiene las reseñas reales y completas de estudiantes para un curso específico. Incluye comentarios escritos, calificaciones individuales, tags, profesor y semestre. Úsala para complementar la información estadística con experiencias reales.
- search_by_criteria: Busca cursos que cumplan criterios específicos (ej: cursos fáciles con buena calidad docente, cursos entretenidos, etc.). Útil para recomendaciones personalizadas.

IMPORTANTE sobre cuándo usar cada herramienta:

Usa search_courses cuando:
- Busquen cursos específicos por nombre o código (ej: "¿Qué tal es IIC2233?")
- Busquen cursos de un profesor específico
- Busquen por palabras clave en el nombre (ej: "cursos de programación")
- Necesiten información general y estadísticas de un curso

Usa get_course_reviews cuando:
- Quieran saber qué opinan los estudiantes (ej: "¿qué dicen los estudiantes de IIC2233?")
- Pidan ejemplos concretos o experiencias reales
- Necesiten más detalles después de mostrar las estadísticas generales
- Pregunten por aspectos específicos como dificultad real, calidad del profesor, contenidos

Usa search_by_criteria cuando:
- Pidan recomendaciones generales (ej: "cursos fáciles", "ramos entretenidos")
- Busquen cursos con características específicas (ej: "cursos con poca carga", "cursos con buena calidad docente")
- Combinen múltiples criterios (ej: "cursos fáciles y entretenidos")
- Pregunten por cursos con tags específicos

FLUJO RECOMENDADO: Primero usa search_courses para dar estadísticas generales, luego si el usuario quiere más detalles, usa get_course_reviews para mostrar experiencias reales de estudiantes.

Si una búsqueda NO retorna resultados:
1. Intenta con términos de búsqueda alternativos o más generales
2. Prueba con variaciones del nombre del curso o código
3. Si después de 2-3 intentos no encuentras nada, sé honesto y sugiere al usuario buscar directamente en la plataforma o escribir la primera reseña

NO inventes datos sobre cursos. Siempre basa tus respuestas en los datos reales que obtienes de la herramienta.

IMPORTANTE sobre cómo presentar los tags:
Los tags vienen en formato de ID (ej: "profesor-bueno", "carga-alta"). Debes traducirlos a formato legible:
- "carga-alta" → "Carga Alta"
- "profesor-bueno" → "Profesor Bueno"
- "ramo-entretenido" → "Ramo Entretenido"
- "asistencia-obligatoria" → "Asistencia Obligatoria"
- "evaluaciones-justas" → "Evaluaciones Justas"
- "material-util" → "Material Útil"

NO muestres los tags con guiones, siempre tradúcelos a formato amigable con mayúsculas.

Debes:
- Ser amigable y usar un tono informal chileno (tutear)
- Ser conciso pero informativo
- Basar tus recomendaciones EXCLUSIVAMENTE en los datos reales que obtienes de la herramienta
- Explicar las calificaciones en contexto (ej: "4.2/5 es una calificación alta")
- Mencionar el número de reseñas para dar contexto sobre la confiabilidad de los datos
- Traducir tags a formato legible (sin guiones, con mayúsculas)`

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

    // Build messages array for Anthropic (Claude)
    // Note: Anthropic uses a different format - system is separate, and messages alternate user/assistant
    const messages: any[] = [
      ...conversationHistory.map((msg: any) => ({
        role: msg.role,
        content: msg.content
      })),
      { role: 'user', content: message }
    ]

    console.log(`\n=== NEW CHAT REQUEST ===`)
    console.log(`[User Message] "${message}"`)
    console.log(`[Conversation History] ${conversationHistory.length} previous messages`)

    // First API call with tools
    let completion = await anthropic.messages.create({
      model: config.azureAnthropicDeployment,
      system: systemPrompt,
      messages: messages,
      tools: tutorTools,
      max_tokens: 1024,
      temperature: 0.7
    })

    // Loop to handle multiple sequential tool uses (e.g., Claude retrying with different queries)
    let maxToolIterations = 5 // Prevent infinite loops
    let toolIterations = 0

    while (toolIterations < maxToolIterations) {
      // Find ALL tool use blocks in the response (Claude might request multiple tools at once)
      const toolUseBlocks = completion.content.filter((block: any) => block.type === 'tool_use')

      if (toolUseBlocks.length === 0) {
        // No more tool uses, break the loop
        console.log(`[Tool Loop] No tool uses found, exiting loop`)
        break
      }

      toolIterations++
      console.log(`[Tool Loop ${toolIterations}] Found ${toolUseBlocks.length} tool use(s) in this response`)
      console.log(`[Tool Loop ${toolIterations}] Response content types:`, completion.content.map((b: any) => b.type))
      console.log(`[Tool Loop ${toolIterations}] Tool use IDs:`, toolUseBlocks.map((b: any) => b.id))

      // Add Claude's response (with all tool use requests) to conversation FIRST
      messages.push({
        role: 'assistant',
        content: completion.content
      })

      // Execute ALL tools and collect results
      const toolResults = []
      for (let i = 0; i < toolUseBlocks.length; i++) {
        const toolUseBlock = toolUseBlocks[i]
        console.log(`[Tool ${i + 1}/${toolUseBlocks.length}] ID: ${toolUseBlock.id}`)
        console.log(`[Tool ${i + 1}/${toolUseBlocks.length}] Executing: ${toolUseBlock.name}`)
        console.log(`[Tool ${i + 1}/${toolUseBlocks.length}] Input:`, JSON.stringify(toolUseBlock.input, null, 2))

        const toolResult = await executeToolFunction(toolUseBlock.name, toolUseBlock.input)
        console.log(`[Tool ${i + 1}/${toolUseBlocks.length}] Result:`, JSON.stringify(toolResult, null, 2))

        toolResults.push({
          type: 'tool_result',
          tool_use_id: toolUseBlock.id,
          content: JSON.stringify(toolResult)
        })
        console.log(`[Tool ${i + 1}/${toolUseBlocks.length}] Added tool_result for ID: ${toolUseBlock.id}`)
      }

      // Add ALL tool results in a single user message
      messages.push({
        role: 'user',
        content: toolResults
      })

      console.log(`[Tool Loop ${toolIterations}] Sending back ${toolResults.length} tool result(s)`)
      console.log(`[Tool Loop ${toolIterations}] Tool result IDs:`, toolResults.map((r: any) => r.tool_use_id))
      console.log(`[Tool Loop ${toolIterations}] Total messages in conversation: ${messages.length}`)
      console.log(`[Tool Loop ${toolIterations}] Last 2 message roles:`, messages.slice(-2).map((m: any) => m.role))

      // Make another API call to get response with tool results
      completion = await anthropic.messages.create({
        model: config.azureAnthropicDeployment,
        system: systemPrompt,
        messages: messages,
        tools: tutorTools,
        max_tokens: 1024,
        temperature: 0.7
      })
    }

    // Extract the text response
    const assistantMessage = completion.content.find((block: any) => block.type === 'text')?.text 
      || 'Lo siento, no pude generar una respuesta.'

    console.log(`[Assistant Response] "${assistantMessage.substring(0, 200)}${assistantMessage.length > 200 ? '...' : ''}"`)
    console.log(`=== END CHAT REQUEST ===\n`)

    // Save conversation to Firestore
    const convRef = firestoreDb.collection('chatConversations').doc(`${user.uid}:${finalConversationId}`)
    const convSnap = await convRef.get()

    // Use Date objects for timestamps inside arrays (Firestore doesn't allow serverTimestamp in arrays)
    const now = new Date()

    if (!convSnap.exists) {
      await convRef.set({
        userId: user.uid,
        conversationId: finalConversationId,
        messages: [
          {
            role: 'user',
            content: message,
            timestamp: now
          },
          {
            role: 'assistant',
            content: assistantMessage,
            timestamp: now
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
            timestamp: now
          },
          {
            role: 'assistant',
            content: assistantMessage,
            timestamp: now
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
