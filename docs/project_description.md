# Reviews UC - Documentación Técnica del Proyecto

## 🎯 Contexto del Problema

Los estudiantes de Ingeniería UC enfrentan alta incertidumbre durante la inscripción de cursos debido a:

- Falta de información estructurada sobre metodologías de aprendizaje
- Desconocimiento de la carga académica real de los cursos
- Dificultad para elegir profesores
- Información dispersa en grupos de Facebook/WhatsApp sin estructura ni fiabilidad

**Consecuencias:**
- Estrés y sobrecarga académica
- Bajo rendimiento estudiantil
- Aumento en tasas de retiro/abandono de cursos

---

## 💡 La Solución

Una **plataforma web centralizada** donde estudiantes pueden escribir y consultar reseñas estructuradas sobre cursos de Ingeniería UC.

---

## 🎯 Funcionalidades Principales

### 1. Sistema de Autenticación
- Login con correo institucional UC (@uc.cl)
- Solo para estudiantes de Ingeniería UC
- Implementado con **Firebase Authentication**
- Registro de nuevos usuarios con validación de email institucional

### 2. Base de Datos de Cursos
- 5-7 cursos en el MVP inicial
- Lista de cursos de Ingeniería + OFGs relevantes
- Información obtenida mediante web scraping
- Actualizable semestralmente
- Almacenado en **Firestore**

### 3. Sistema de Reseñas
- Comentarios escritos por estudiantes
- Valoración cuantitativa con escalas (1-5) para:
  - Carga académica
  - Calidad de docencia
  - Relevancia de contenidos
  - Importancia de asistencia a clases
- Opción de reseña anónima
- Almacenamiento en **Firestore**
- Cálculo automático de promedios por curso

### 4. Búsqueda y Filtros
- Por nombre de curso
- Por código de curso
- Por profesor
- Por valoración/rating promedio
- Por departamento
- Ordenamiento por relevancia, rating, cantidad de reseñas

### 5. Chatbot con IA (Prototipo)
- Responde preguntas frecuentes sobre cursos
- Sugiere asignaturas según criterios básicos (carga académica, experiencias previas)
- Utiliza información de reseñas almacenadas en Firestore como contexto
- Implementado con **OpenAI API** (GPT-3.5-turbo o GPT-4)
- Respuestas contextualizadas basadas en reseñas reales

### 6. Interfaz Web
- Responsive (mobile-first)
- Accesible
- UX amigable e intuitiva
- Server-Side Rendering para mejor SEO y performance

---

## 🏗️ Stack Tecnológico

### Frontend & Framework
- **Nuxt 3** (Vue 3)
- **Nuxt UI** o **Tailwind CSS** para estilos
- Server-Side Rendering (SSR) o Static Site Generation (SSG)
- Composables de Vue 3 para lógica reutilizable
- TypeScript para type safety

### Backend & Servicios
- **Firebase Admin SDK** (operaciones server-side)
- **nuxt-vuefire plugin** (integración client-side)
- **Firebase Authentication** (autenticación con email/password)
- **Firestore** (base de datos NoSQL en tiempo real)
- **Nuxt Server Routes** (API endpoints serverless)
- **Firebase Hosting** (deployment opcional)

### Inteligencia Artificial
- **OpenAI API** (GPT-3.5-turbo o GPT-4)
- Integración vía Nuxt server routes (mantiene API key segura)
- Context window con reseñas de cursos para respuestas contextualizadas
- Sistema de prompts optimizado para asistente educativo

### Web Scraping
- **Cheerio** o **Puppeteer** (Node.js)
- Script separado o Nuxt server route para actualización periódica de cursos
- Extracción de información desde sitios oficiales UC

### Deployment
- **Vercel** o **Netlify** (recomendado para Nuxt)
- **Firebase Hosting** (alternativa)
- Variables de entorno para API keys y configuración

---

## 📁 Arquitectura de la Aplicación

### Estructura de Directorios Nuxt