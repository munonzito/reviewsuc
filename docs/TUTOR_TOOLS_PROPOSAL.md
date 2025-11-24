# AI Tutor Tools Proposal

## Overview

This document proposes implementing **Tool Use** (function calling) for the AI Tutor to give Claude access to real course data from the Reviews UC database. This will transform the tutor from a generic chatbot into an intelligent assistant with actual knowledge of courses and reviews.

## Why Add Tools?

**Current Problem:** The tutor can only provide generic advice because it doesn't have access to actual course data.

**With Tools:** The tutor can:
- Search for specific courses by name or code
- Provide real statistics (ratings, difficulty, workload)
- Recommend courses based on actual student reviews
- Answer specific questions about professors and course content
- Compare multiple courses with real data

## Understanding Tool Use in Claude

### How It Works

1. **You define tools** - Functions with names, descriptions, and input schemas
2. **Claude decides** - When a user asks "What's the rating for IIC2233?", Claude recognizes it needs the `search_courses` tool
3. **Claude requests** - Returns `stop_reason: "tool_use"` with tool name and parameters
4. **Your code executes** - You run the actual function (query Firestore)
5. **Return results** - Send data back to Claude with `tool_result`
6. **Claude responds** - Uses the data to answer naturally: "IIC2233 has an average teaching quality of 4.2..."

### Code Flow Example

```typescript
// 1. User asks
"¿Qué tan difícil es IIC2233?"

// 2. Claude responds with tool_use
{
  stop_reason: "tool_use",
  content: [{
    type: "tool_use",
    id: "toolu_123",
    name: "search_courses",
    input: { search: "IIC2233" }
  }]
}

// 3. You execute the tool
const courses = await searchCourses("IIC2233")

// 4. You send result back
{
  role: "user",
  content: [{
    type: "tool_result",
    tool_use_id: "toolu_123",
    content: JSON.stringify(courses)
  }]
}

// 5. Claude answers naturally
"IIC2233 tiene una carga académica promedio de 4.1/5..."
```

## Proposed Tools

### 1. `search_courses` 🔍

**Purpose:** Search for courses by name, code, or professor

**When Claude Would Use It:**
- "¿Qué cursos hay de programación?"
- "Busca el curso IIC2233"
- "¿Qué ramos dicta el profesor Juan Pérez?"

**Input Schema:**
```typescript
{
  search?: string,          // Course name, code, or professor
  department?: string,      // e.g., "Computación"
  sortBy?: string,         // 'name' | 'teachingQuality' | 'totalReviews'
  limit?: number           // Default 10
}
```

**Output:**
```typescript
{
  courses: [{
    id: string,
    code: string,
    name: string,
    department: string,
    averageTeachingQuality: number,
    averageAcademicLoad: number,
    totalReviews: number,
    professors: string[]
  }]
}
```

**Implementation:** Uses existing `/api/courses` endpoint

---

### 2. `get_course_details` 📊

**Purpose:** Get detailed statistics and information for a specific course

**When Claude Would Use It:**
- "Cuéntame sobre IIC2233"
- "¿Cuál es el promedio de calificaciones de Programación Avanzada?"
- "Dame detalles del curso con ID abc123"

**Input Schema:**
```typescript
{
  courseId: string,        // Firestore document ID
}
```

**Output:**
```typescript
{
  course: {
    id: string,
    code: string,
    name: string,
    department: string,
    credits: number,
    averageAcademicLoad: number,          // 0-5
    averageTeachingQuality: number,       // 0-5
    averageContentRelevance: number,      // 0-5
    averageAttendanceImportance: number,  // 0-5
    totalReviews: number,
    tagStatistics: Record<string, number>, // e.g., {"carga-alta": 12}
    professors: string[]
  }
}
```

**Implementation:** Uses existing `/api/courses/[id]` endpoint

---

### 3. `get_course_reviews` 💬

**Purpose:** Get actual student reviews for a course

**When Claude Would Use It:**
- "¿Qué opinan los estudiantes de IIC2233?"
- "Muéstrame las reseñas del curso"
- "¿Qué dicen sobre el profesor?"

**Input Schema:**
```typescript
{
  courseId: string,        // Required
  limit?: number,          // Default 5 (to avoid overwhelming Claude)
  minRating?: number,      // Filter by minimum teaching quality
  tags?: string[]          // Filter by specific tags
}
```

**Output:**
```typescript
{
  reviews: [{
    id: string,
    courseCode: string,
    courseName: string,
    isAnonymous: boolean,
    academicLoad: number,
    teachingQuality: number,
    contentRelevance: number,
    attendanceImportance: number,
    comment: string,
    tags: string[],
    professor?: string,
    semester?: string,
    helpfulVotes: number
  }],
  count: number
}
```

**Implementation:** Uses existing `/api/reviews` endpoint with enhancements

---

### 4. `search_by_criteria` 🎯

**Purpose:** Find courses matching specific criteria (difficulty, workload, tags)

**When Claude Would Use It:**
- "Recomiéndame ramos fáciles"
- "¿Qué cursos tienen poca carga académica?"
- "Busca ramos entretenidos con buena calificación"

**Input Schema:**
```typescript
{
  maxAcademicLoad?: number,        // Max difficulty (0-5)
  minTeachingQuality?: number,     // Min rating (0-5)
  tags?: string[],                 // e.g., ["ramo-entretenido"]
  department?: string,
  limit?: number                   // Default 10
}
```

**Output:**
```typescript
{
  courses: [/* same as search_courses */],
  count: number
}
```

**Implementation:** New endpoint needed - queries Firestore with filters

---

### 5. `compare_courses` ⚖️

**Purpose:** Compare statistics between multiple courses

**When Claude Would Use It:**
- "Compara IIC2233 con IIC2343"
- "¿Cuál es mejor: Programación Avanzada o Base de Datos?"
- "Diferencias entre curso A y curso B"

**Input Schema:**
```typescript
{
  courseIds: string[],     // 2-4 course IDs
}
```

**Output:**
```typescript
{
  comparison: [{
    courseId: string,
    code: string,
    name: string,
    averageAcademicLoad: number,
    averageTeachingQuality: number,
    totalReviews: number,
    mostCommonTags: string[]  // Top 3 tags
  }]
}
```

**Implementation:** Fetch multiple courses and format for comparison

---

## Tool Priority & Implementation Phases

### Phase 1: Core Tools (MVP) - RECOMMENDED START
1. ✅ `search_courses` - Most essential, reuses existing endpoint
2. ✅ `get_course_details` - Critical for providing actual data, reuses existing endpoint
3. ✅ `get_course_reviews` - Adds real student perspectives, reuses existing endpoint

**Effort:** ~4-6 hours
**Impact:** 🔥 High - Transforms tutor from generic to data-driven

### Phase 2: Enhanced Discovery
4. `search_by_criteria` - Better recommendations
5. `compare_courses` - Helps decision-making

**Effort:** ~3-4 hours
**Impact:** Medium - Nice-to-have, improves UX

---

## Implementation Plan

### Step 1: Create Tool Utilities (server/utils/tutorTools.ts)

```typescript
import { firestoreDb } from '../lib/firebase'

export const tutorTools = [
  {
    name: "search_courses",
    description: "Busca cursos por nombre, código o profesor. Útil para encontrar información sobre cursos específicos o listar cursos que coincidan con un criterio.",
    input_schema: {
      type: "object",
      properties: {
        search: {
          type: "string",
          description: "Término de búsqueda (nombre, código o profesor)"
        },
        department: {
          type: "string", 
          description: "Filtrar por departamento (opcional)"
        },
        limit: {
          type: "number",
          description: "Número máximo de resultados (default: 10)"
        }
      }
    }
  },
  // ... more tools
]

export async function executeToolFunction(toolName: string, toolInput: any) {
  switch (toolName) {
    case 'search_courses':
      return await searchCourses(toolInput)
    case 'get_course_details':
      return await getCourseDetails(toolInput)
    case 'get_course_reviews':
      return await getCourseReviews(toolInput)
    default:
      throw new Error(`Unknown tool: ${toolName}`)
  }
}
```

### Step 2: Update Chat Endpoint Logic

```typescript
// In server/api/chat/index.post.ts

// First call with tools
const response = await anthropic.messages.create({
  model: config.azureAnthropicDeployment,
  system: systemPrompt,
  messages: messages,
  tools: tutorTools,  // ← Add tools
  max_tokens: 1024
})

// Check if Claude wants to use a tool
const toolUseBlock = response.content.find(block => block.type === 'tool_use')

if (toolUseBlock) {
  // Execute the tool
  const toolResult = await executeToolFunction(
    toolUseBlock.name,
    toolUseBlock.input
  )
  
  // Add assistant's tool request to conversation
  messages.push({ role: 'assistant', content: response.content })
  
  // Add tool result
  messages.push({
    role: 'user',
    content: [{
      type: 'tool_result',
      tool_use_id: toolUseBlock.id,
      content: JSON.stringify(toolResult)
    }]
  })
  
  // Final call to get natural language response
  const finalResponse = await anthropic.messages.create({
    model: config.azureAnthropicDeployment,
    system: systemPrompt,
    messages: messages,
    tools: tutorTools,
    max_tokens: 1024
  })
  
  assistantMessage = finalResponse.content.find(b => b.type === 'text')?.text
}
```

### Step 3: Enhanced System Prompt

Update the system prompt to mention available tools:

```typescript
const systemPrompt = `Eres un asistente especializado de Reviews UC...

Tienes acceso a herramientas para consultar información real de cursos:
- search_courses: Buscar cursos por nombre, código o profesor
- get_course_details: Obtener estadísticas detalladas de un curso
- get_course_reviews: Leer reseñas reales de estudiantes

IMPORTANTE: Siempre usa estas herramientas cuando el usuario pregunte por cursos específicos.
NO inventes datos. Si no tienes información, usa las herramientas o sé honesto.`
```

---

## Benefits

### For Students
- ✅ **Accurate Information** - Real data instead of generic advice
- ✅ **Faster Discovery** - Natural language queries instead of manual searching
- ✅ **Better Decisions** - Compare courses with actual statistics
- ✅ **Student Perspectives** - Access to real reviews in conversation

### For Platform
- ✅ **Higher Engagement** - More useful = more usage
- ✅ **SEO Value** - "AI tutor with real course data" differentiator
- ✅ **Data Utilization** - Makes review data more accessible
- ✅ **Reduced Support** - AI answers common questions

---

## Example Conversations

### Before Tools (Generic)
**User:** "¿Qué tan difícil es IIC2233?"

**Tutor:** "No tengo información específica sobre IIC2233, pero Programación Avanzada suele ser un curso desafiante. Te recomiendo buscar reseñas en la plataforma."

### After Tools (Intelligent)
**User:** "¿Qué tan difícil es IIC2233?"

**Tutor:** *[Uses search_courses → get_course_details]*

"IIC2233 (Programación Avanzada) tiene una carga académica promedio de **4.1/5** según 45 reseñas de estudiantes. El 68% de estudiantes lo etiquetan como 'Carga Alta'. 

La calidad docente es de **4.3/5**, así que aunque es exigente, los profes son buenos. ¿Quieres que te muestre algunas reseñas específicas?"

---

## Testing Strategy

1. **Unit Tests** - Test each tool function independently
2. **Integration Tests** - Test full conversation flow with tools
3. **User Testing** - Sample queries:
   - "Busca cursos de computación"
   - "¿Cuál es el mejor ramo de programación?"
   - "Compara IIC2233 con IIC2343"
   - "Recomiéndame ramos fáciles para este semestre"

---

## Costs & Performance

### Token Usage
- Tools add ~350 tokens to each request (from Anthropic docs)
- Tool use requires 2 API calls instead of 1
- **Estimated cost increase:** 2-3x per query that uses tools

### Optimization
- Limit review results to top 5-10 most helpful
- Cache common queries (popular courses)
- Use Claude Haiku for tool reasoning (cheaper)

---

## Next Steps

**Recommended Approach:**

1. **Start with Phase 1 (3 core tools)** ✅
2. Test with beta users
3. Analyze which tools are most used
4. Add Phase 2 tools based on usage data

**Estimated Timeline:**
- Phase 1 Implementation: 1-2 days
- Testing & Refinement: 1 day  
- Phase 2 (optional): 1 day

---

## Questions to Discuss

1. Should we limit tool usage to reduce costs? (e.g., max 2 tools per conversation)
2. Do we want to track tool usage analytics?
3. Should the tutor proactively suggest using tools, or wait for questions?
4. Any specific use cases you want to prioritize?

---

## Resources

- [Anthropic Tool Use Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Example Implementation](https://github.com/anthropics/anthropic-cookbook/blob/main/tool_use/customer_service_agent.ipynb)
- Existing API endpoints ready to be wrapped as tools!
