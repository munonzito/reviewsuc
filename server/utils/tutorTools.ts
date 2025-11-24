import { firestoreDb } from '../lib/firebase'
import type { Course } from '../../types/course'

/**
 * Tool Definitions for Claude
 * These define what tools are available and how Claude should use them
 */
export const tutorTools = [
  {
    name: "search_courses",
    description: `Busca cursos en la base de datos de Reviews UC. 
    
    Úsala para:
    - Buscar cursos por nombre (ej: "programación", "base de datos")
    - Buscar por código específico (ej: "IIC2233", "IIC2343")
    - Buscar cursos de un profesor específico
    - Buscar por departamento
    - Obtener detalles completos de un curso específico
    
    Retorna información completa incluyendo: código, nombre, departamento, promedios de calificaciones (carga académica, calidad docente, relevancia de contenidos, importancia de asistencia), número total de reseñas, estadísticas de tags, y lista de profesores.`,
    input_schema: {
      type: "object",
      properties: {
        search: {
          type: "string",
          description: "Término de búsqueda: nombre del curso, código (ej: IIC2233), o nombre del profesor. Deja vacío para obtener todos los cursos."
        },
        department: {
          type: "string",
          description: "Filtrar por departamento específico (ej: 'Computación', 'Matemáticas', 'Eléctrica')"
        },
        sortBy: {
          type: "string",
          enum: ["name", "code", "teachingQuality", "totalReviews"],
          description: "Criterio de ordenamiento: 'name' (alfabético por nombre), 'code' (por código), 'teachingQuality' (por calidad docente), 'totalReviews' (por cantidad de reseñas)"
        },
        limit: {
          type: "number",
          description: "Número máximo de cursos a retornar. Default: 10. Usa un valor menor (3-5) para búsquedas específicas, mayor (10-20) para listas amplias."
        }
      }
    }
  },
  {
    name: "get_course_reviews",
    description: `Obtiene las reseñas reales de estudiantes para un curso específico.
    
    Úsala cuando:
    - El usuario quiera saber qué opinan los estudiantes sobre un curso
    - Necesites ejemplos concretos de experiencias de estudiantes
    - Quieran conocer detalles sobre profesores, contenido, o dificultad del curso
    - Busquen información más detallada después de ver las estadísticas generales
    
    Las reseñas incluyen: calificaciones individuales (carga académica, calidad docente, relevancia de contenidos, importancia de asistencia), comentarios escritos, tags, profesor, y semestre.
    
    IMPORTANTE: Usa esta herramienta DESPUÉS de search_courses para complementar la información con experiencias reales.`,
    input_schema: {
      type: "object",
      properties: {
        courseId: {
          type: "string",
          description: "ID del curso en Firestore (obtenido de search_courses o search_by_criteria). REQUERIDO."
        },
        limit: {
          type: "number",
          description: "Número máximo de reseñas a retornar. Default: 5. Usa 3-5 para dar ejemplos concretos sin abrumar."
        }
      },
      required: ["courseId"]
    }
  },
  {
    name: "search_by_criteria",
    description: `Busca cursos que cumplan criterios específicos de dificultad, calidad y características.
    
    Úsala cuando el usuario busque:
    - Cursos fáciles o difíciles (carga académica)
    - Cursos con buena o mala calidad docente
    - Cursos con tags específicos (ej: "ramo-entretenido", "carga-alta")
    - Recomendaciones basadas en múltiples criterios combinados
    
    IMPORTANTE: Las calificaciones van de 0 a 5, donde:
    - Carga académica: 1-2 = fácil, 3 = moderado, 4-5 = difícil
    - Calidad docente: 1-2 = mala, 3 = regular, 4-5 = buena/excelente
    
    Tags disponibles: "carga-alta", "profesor-bueno", "ramo-entretenido", "asistencia-obligatoria", "evaluaciones-justas", "material-util"`,
    input_schema: {
      type: "object",
      properties: {
        maxAcademicLoad: {
          type: "number",
          description: "Carga académica máxima aceptable (0-5). Usa esto para buscar cursos fáciles. Ej: maxAcademicLoad: 3 = cursos con carga baja a moderada"
        },
        minAcademicLoad: {
          type: "number",
          description: "Carga académica mínima (0-5). Usa esto para buscar cursos desafiantes. Ej: minAcademicLoad: 4 = cursos con carga alta"
        },
        minTeachingQuality: {
          type: "number",
          description: "Calidad docente mínima requerida (0-5). Ej: minTeachingQuality: 4 = solo cursos con buena calidad docente"
        },
        maxTeachingQuality: {
          type: "number",
          description: "Calidad docente máxima (0-5). Raramente usado."
        },
        minContentRelevance: {
          type: "number",
          description: "Relevancia de contenidos mínima (0-5)"
        },
        tags: {
          type: "array",
          items: { type: "string" },
          description: "Tags específicos que debe tener el curso. Opciones: 'carga-alta', 'profesor-bueno', 'ramo-entretenido', 'asistencia-obligatoria', 'evaluaciones-justas', 'material-util'"
        },
        department: {
          type: "string",
          description: "Filtrar por departamento (opcional)"
        },
        sortBy: {
          type: "string",
          enum: ["teachingQuality", "academicLoad", "totalReviews", "name"],
          description: "Ordenar por: 'teachingQuality' (mejor primero), 'academicLoad' (más fácil primero), 'totalReviews' (más reseñas), 'name' (alfabético)"
        },
        limit: {
          type: "number",
          description: "Número máximo de resultados. Default: 10"
        }
      }
    }
  }
]

/**
 * Tool Execution Functions
 * These are the actual implementations that run when Claude requests a tool
 */

interface SearchCoursesInput {
  search?: string
  department?: string
  sortBy?: 'name' | 'code' | 'teachingQuality' | 'totalReviews'
  limit?: number
}

async function searchCourses(input: SearchCoursesInput) {
  try {
    const {
      search = '',
      department = '',
      sortBy = 'name',
      limit = 10
    } = input

    let coursesQuery = firestoreDb.collection('courses')

    // Filter by department if provided
    if (department) {
      coursesQuery = coursesQuery.where('department', '==', department) as any
    }

    // Get courses from Firestore
    const snapshot = await coursesQuery.get()
    let courses: Course[] = []

    snapshot.forEach((doc) => {
      const data = doc.data()
      courses.push({
        id: doc.id,
        code: data.code,
        name: data.name,
        department: data.department,
        credits: data.credits,
        averageAcademicLoad: data.averageAcademicLoad || 0,
        averageTeachingQuality: data.averageTeachingQuality || 0,
        averageContentRelevance: data.averageContentRelevance || 0,
        averageAttendanceImportance: data.averageAttendanceImportance || 0,
        totalReviews: data.totalReviews || 0,
        tagStatistics: data.tagStatistics || {},
        professors: data.professors || [],
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      })
    })

    // Client-side filtering by search term (name, code, or professor)
    // Uses accent-insensitive comparison
    if (search) {
      const searchNormalized = normalizeString(search)
      courses = courses.filter((course) => {
        const matchesName = normalizeString(course.name).includes(searchNormalized)
        const matchesCode = normalizeString(course.code).includes(searchNormalized)
        const matchesProfessor = course.professors.some(prof => 
          normalizeString(prof).includes(searchNormalized)
        )
        return matchesName || matchesCode || matchesProfessor
      })
    }

    // Sort courses
    courses.sort((a, b) => {
      switch (sortBy) {
        case 'code':
          return a.code.localeCompare(b.code)
        case 'teachingQuality':
          return b.averageTeachingQuality - a.averageTeachingQuality
        case 'totalReviews':
          return b.totalReviews - a.totalReviews
        case 'name':
        default:
          return a.name.localeCompare(b.name)
      }
    })

    // Apply limit
    const limitedCourses = courses.slice(0, limit)

    // Return formatted response
    return {
      success: true,
      count: limitedCourses.length,
      totalMatches: courses.length,
      courses: limitedCourses.map(course => ({
        id: course.id,
        code: course.code,
        name: course.name,
        department: course.department,
        credits: course.credits,
        averageAcademicLoad: course.averageAcademicLoad,
        averageTeachingQuality: course.averageTeachingQuality,
        averageContentRelevance: course.averageContentRelevance,
        averageAttendanceImportance: course.averageAttendanceImportance,
        totalReviews: course.totalReviews,
        topTags: getTopTags(course.tagStatistics || {}, 3),
        professors: course.professors
      }))
    }
  } catch (error) {
    console.error('Error in searchCourses tool:', error)
    return {
      success: false,
      error: 'Error buscando cursos',
      courses: []
    }
  }
}

/**
 * Helper function to normalize strings for accent-insensitive comparison
 */
function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents/tildes
}

/**
 * Helper function to get top N tags from tag statistics
 */
function getTopTags(tagStats: Record<string, number>, limit: number = 3): string[] {
  return Object.entries(tagStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([tag]) => tag)
}

interface GetCourseReviewsInput {
  courseId: string
  limit?: number
}

async function getCourseReviews(input: GetCourseReviewsInput) {
  try {
    const { courseId, limit = 5 } = input

    // Fetch reviews from Firestore
    const reviewsSnapshot = await firestoreDb
      .collection('reviews')
      .where('courseId', '==', courseId)
      .orderBy('helpfulVotes', 'desc') // Most helpful reviews first
      .limit(limit)
      .get()

    if (reviewsSnapshot.empty) {
      return {
        success: true,
        count: 0,
        message: 'No hay reseñas disponibles para este curso todavía.',
        reviews: []
      }
    }

    const reviews: any[] = []
    reviewsSnapshot.forEach((doc) => {
      const data = doc.data()
      reviews.push({
        id: doc.id,
        courseCode: data.courseCode,
        courseName: data.courseName,
        academicLoad: data.academicLoad,
        teachingQuality: data.teachingQuality,
        contentRelevance: data.contentRelevance,
        attendanceImportance: data.attendanceImportance,
        comment: data.comment,
        tags: data.tags || [],
        professor: data.professor,
        semester: data.semester,
        helpfulVotes: data.helpfulVotes || 0,
        isAnonymous: data.isAnonymous
      })
    })

    return {
      success: true,
      count: reviews.length,
      courseId,
      reviews
    }
  } catch (error) {
    console.error('Error in getCourseReviews tool:', error)
    return {
      success: false,
      error: 'Error obteniendo reseñas del curso',
      reviews: []
    }
  }
}

interface SearchByCriteriaInput {
  maxAcademicLoad?: number
  minAcademicLoad?: number
  minTeachingQuality?: number
  maxTeachingQuality?: number
  minContentRelevance?: number
  tags?: string[]
  department?: string
  sortBy?: 'teachingQuality' | 'academicLoad' | 'totalReviews' | 'name'
  limit?: number
}

async function searchByCriteria(input: SearchByCriteriaInput) {
  try {
    const {
      maxAcademicLoad,
      minAcademicLoad,
      minTeachingQuality,
      maxTeachingQuality,
      minContentRelevance,
      tags = [],
      department = '',
      sortBy = 'teachingQuality',
      limit = 10
    } = input

    let coursesQuery = firestoreDb.collection('courses')

    // Filter by department if provided
    if (department) {
      coursesQuery = coursesQuery.where('department', '==', department) as any
    }

    // Get courses from Firestore
    const snapshot = await coursesQuery.get()
    let courses: Course[] = []

    snapshot.forEach((doc) => {
      const data = doc.data()
      courses.push({
        id: doc.id,
        code: data.code,
        name: data.name,
        department: data.department,
        credits: data.credits,
        averageAcademicLoad: data.averageAcademicLoad || 0,
        averageTeachingQuality: data.averageTeachingQuality || 0,
        averageContentRelevance: data.averageContentRelevance || 0,
        averageAttendanceImportance: data.averageAttendanceImportance || 0,
        totalReviews: data.totalReviews || 0,
        tagStatistics: data.tagStatistics || {},
        professors: data.professors || [],
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      })
    })

    // Apply criteria filters
    courses = courses.filter((course) => {
      // Only filter courses that have reviews (avoid filtering courses with no data)
      if (course.totalReviews === 0) {
        return false
      }

      // Academic load filters
      if (maxAcademicLoad !== undefined && course.averageAcademicLoad > maxAcademicLoad) {
        return false
      }
      if (minAcademicLoad !== undefined && course.averageAcademicLoad < minAcademicLoad) {
        return false
      }

      // Teaching quality filters
      if (minTeachingQuality !== undefined && course.averageTeachingQuality < minTeachingQuality) {
        return false
      }
      if (maxTeachingQuality !== undefined && course.averageTeachingQuality > maxTeachingQuality) {
        return false
      }

      // Content relevance filter
      if (minContentRelevance !== undefined && course.averageContentRelevance < minContentRelevance) {
        return false
      }

      // Tags filter - course must have ALL specified tags
      if (tags.length > 0) {
        const courseTagStats = course.tagStatistics || {}
        const courseTags = Object.keys(courseTagStats)
        const hasAllTags = tags.every(tag => courseTags.includes(tag))
        if (!hasAllTags) {
          return false
        }
      }

      return true
    })

    // Sort courses
    courses.sort((a, b) => {
      switch (sortBy) {
        case 'teachingQuality':
          return b.averageTeachingQuality - a.averageTeachingQuality
        case 'academicLoad':
          // Lower academic load first (easier courses)
          return a.averageAcademicLoad - b.averageAcademicLoad
        case 'totalReviews':
          return b.totalReviews - a.totalReviews
        case 'name':
        default:
          return a.name.localeCompare(b.name)
      }
    })

    // Apply limit
    const limitedCourses = courses.slice(0, limit)

    // Return formatted response
    return {
      success: true,
      count: limitedCourses.length,
      totalMatches: courses.length,
      criteria: {
        maxAcademicLoad,
        minAcademicLoad,
        minTeachingQuality,
        maxTeachingQuality,
        minContentRelevance,
        tags,
        department
      },
      courses: limitedCourses.map(course => ({
        id: course.id,
        code: course.code,
        name: course.name,
        department: course.department,
        credits: course.credits,
        averageAcademicLoad: course.averageAcademicLoad,
        averageTeachingQuality: course.averageTeachingQuality,
        averageContentRelevance: course.averageContentRelevance,
        averageAttendanceImportance: course.averageAttendanceImportance,
        totalReviews: course.totalReviews,
        topTags: getTopTags(course.tagStatistics || {}, 3),
        professors: course.professors
      }))
    }
  } catch (error) {
    console.error('Error in searchByCriteria tool:', error)
    return {
      success: false,
      error: 'Error buscando cursos por criterios',
      courses: []
    }
  }
}

/**
 * Main tool executor - routes tool requests to their implementations
 */
export async function executeToolFunction(toolName: string, toolInput: any) {
  switch (toolName) {
    case 'search_courses':
      return await searchCourses(toolInput)
    
    case 'get_course_reviews':
      return await getCourseReviews(toolInput)
    
    case 'search_by_criteria':
      return await searchByCriteria(toolInput)
    
    default:
      throw new Error(`Unknown tool: ${toolName}`)
  }
}
