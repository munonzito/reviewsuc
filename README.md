# Reviews UC

> Plataforma web centralizada de reseñas de cursos para estudiantes de Ingeniería UC

## 🎯 Descripción

Reviews UC es una aplicación web que permite a estudiantes de Ingeniería de la Pontificia Universidad Católica de Chile escribir y consultar reseñas estructuradas sobre cursos, ayudando a tomar decisiones informadas durante la inscripción de ramos.

## ✨ Características Principales

- 🔐 **Autenticación UC**: Solo correos @uc.cl
- 📝 **Reseñas Estructuradas**: Calificaciones cuantitativas y comentarios
- 🔍 **Búsqueda Avanzada**: Filtra por curso, profesor, departamento, etc.
- 🤖 **Asistente IA**: Chatbot con OpenAI para recomendaciones personalizadas
- 📊 **Estadísticas**: Visualiza tendencias y promedios de cursos
- 👥 **Sistema de Votos**: Marca reseñas como útiles
- 🛡️ **Moderación**: Reporta contenido inapropiado

## 🏗️ Stack Tecnológico

- **Framework**: Nuxt 3 (Vue 3 + TypeScript)
- **Estilos**: Tailwind CSS
- **Backend**: Firebase Admin SDK
- **Base de Datos**: Firestore
- **Autenticación**: Firebase Auth
- **IA**: OpenAI API (GPT-3.5-turbo/GPT-4)
- **Deployment**: Vercel

## 📋 Requisitos Previos

- Node.js 18+ 
- npm o yarn
- Cuenta de Firebase
- API Key de OpenAI (para el chatbot)

## 🚀 Instalación

1. **Clonar el repositorio**
```bash
cd reviewsuc
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**

Copia `.env.example` a `.env` y completa las variables:

```bash
cp .env.example .env
```

Necesitarás:
- Credenciales de Firebase Admin SDK
- Configuración de Firebase Client SDK
- OpenAI API Key

4. **Ejecutar en desarrollo**
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
reviewsuc/
├── app/
│   ├── components/      # Componentes Vue reutilizables
│   ├── composables/     # Composables de Vue
│   ├── middleware/      # Middleware de rutas
│   ├── pages/          # Páginas de la aplicación
│   └── plugins/        # Plugins de Nuxt
├── server/
│   ├── api/            # Endpoints de API
│   ├── lib/            # Librerías del servidor
│   ├── middleware/     # Middleware del servidor
│   └── utils/          # Utilidades del servidor
├── types/              # Definiciones de TypeScript
├── public/             # Archivos estáticos
└── docs/               # Documentación

## 🔐 Autenticación

Reviews UC utiliza Firebase Authentication con validación de correos institucionales:

- Solo se permiten correos `@uc.cl`
- Sistema de sesiones con cookies HTTP-only
- Duración de sesión: 14 días

## 📝 Fases de Desarrollo

- ✅ **Fase 1**: Configuración y Autenticación
- 🚧 **Fase 2**: Base de Datos de Cursos
- ⏳ **Fase 3**: Sistema de Reseñas
- ⏳ **Fase 4**: Chatbot con IA
- ⏳ **Fase 5**: Perfil de Usuario
- ⏳ **Fase 6**: Testing y Deployment

Ver documentación detallada en `/docs/`

## 🤝 Contribuciones

Este es un proyecto académico. Para contribuir:

1. Crea un fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de código abierto para uso académico.

## 👥 Autor

Desarrollado para estudiantes de Ingeniería UC

## 📞 Contacto

¿Tienes preguntas o sugerencias? Abre un issue en el repositorio.

---

**Nota**: Este proyecto requiere credenciales de Firebase y OpenAI. No subas tus archivos `.env` al repositorio.
