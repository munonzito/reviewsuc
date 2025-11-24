/**
 * Composable for formatting Firestore timestamps to human-readable dates
 */
export const useDateFormat = () => {
  /**
   * Converts various timestamp formats to a JavaScript Date object
   */
  const parseTimestamp = (timestamp: any): Date | null => {
    if (!timestamp) return null

    try {
      // Handle Firestore Timestamp object (with toDate method)
      if (timestamp.toDate && typeof timestamp.toDate === 'function') {
        return timestamp.toDate()
      }
      
      // Handle serialized Firestore Timestamp (from API)
      if (timestamp._seconds !== undefined) {
        return new Date(timestamp._seconds * 1000)
      }
      
      // Handle ISO string or number
      const date = new Date(timestamp)
      
      // Check if date is valid
      if (isNaN(date.getTime())) {
        console.error('Invalid date:', timestamp)
        return null
      }
      
      return date
    } catch (error) {
      console.error('Error parsing timestamp:', error, timestamp)
      return null
    }
  }

  /**
   * Formats a timestamp as a full date (e.g., "21 de noviembre de 2025")
   */
  const formatDate = (timestamp: any, fallback: string = 'Fecha no disponible'): string => {
    const date = parseTimestamp(timestamp)
    if (!date) return fallback

    return new Intl.DateTimeFormat('es-CL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date)
  }

  /**
   * Formats a timestamp as time only (e.g., "14:30")
   */
  const formatTime = (timestamp: any, fallback: string = ''): string => {
    const date = parseTimestamp(timestamp)
    if (!date) return fallback

    return new Intl.DateTimeFormat('es-CL', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  /**
   * Formats a timestamp as both date and time (e.g., "21 de noviembre de 2025, 14:30")
   */
  const formatDateTime = (timestamp: any, fallback: string = 'Fecha no disponible'): string => {
    const date = parseTimestamp(timestamp)
    if (!date) return fallback

    return new Intl.DateTimeFormat('es-CL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  /**
   * Formats a timestamp as relative time (e.g., "hace 2 horas")
   */
  const formatRelative = (timestamp: any, fallback: string = ''): string => {
    const date = parseTimestamp(timestamp)
    if (!date) return fallback

    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffSecs = Math.floor(diffMs / 1000)
    const diffMins = Math.floor(diffSecs / 60)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffSecs < 60) {
      return 'hace un momento'
    } else if (diffMins < 60) {
      return `hace ${diffMins} ${diffMins === 1 ? 'minuto' : 'minutos'}`
    } else if (diffHours < 24) {
      return `hace ${diffHours} ${diffHours === 1 ? 'hora' : 'horas'}`
    } else if (diffDays < 7) {
      return `hace ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`
    } else {
      return formatDate(timestamp, fallback)
    }
  }

  return {
    parseTimestamp,
    formatDate,
    formatTime,
    formatDateTime,
    formatRelative
  }
}
