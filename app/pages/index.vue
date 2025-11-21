<template>
  <div class="bg-gradient-to-br from-gradient-start to-gradient-end text-white min-h-screen">
    <!-- Hero Section -->
    <section class="max-w-7xl mx-auto px-8 py-16 lg:py-24">
      <div class="text-center">
        <h1 class="font-extrabold text-4xl lg:text-6xl tracking-tight mb-6">
          <span class="block mb-2">Reseñas de Cursos</span>
          <span class="relative inline-block">
            <span class="absolute bg-uc-yellow -left-2 -top-1 -bottom-1 -right-2 md:-left-3 md:-top-0 md:-bottom-0 md:-right-3 -rotate-1"></span>
            <span class="relative text-uc-blue">Ingeniería UC</span>
          </span>
        </h1>
        
        <p class="text-xl lg:text-2xl opacity-90 leading-relaxed max-w-3xl mx-auto mb-12">
          Lee experiencias reales de estudiantes y toma decisiones informadas sobre tus cursos.
        </p>

        <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <NuxtLink
            to="/cursos"
            class="bg-white hover:bg-gray-100 text-uc-blue font-bold text-lg px-8 py-4 rounded-full transition-all duration-300 transform hover:scale-105 shadow-xl min-w-[200px]"
          >
            Explorar Cursos
          </NuxtLink>
          <NuxtLink
            v-if="isAuthenticated"
            to="/chat"
            class="bg-white/20 hover:bg-white/30 border-2 border-white text-white font-bold text-lg px-8 py-4 rounded-full transition-all duration-300 transform hover:scale-105 min-w-[200px]"
          >
            Asistente IA
          </NuxtLink>
          <NuxtLink
            v-else
            to="/acceder"
            class="bg-white/20 hover:bg-white/30 border-2 border-white text-white font-bold text-lg px-8 py-4 rounded-full transition-all duration-300 transform hover:scale-105 min-w-[200px]"
          >
            Únete Ahora
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="bg-white/5 backdrop-blur-sm py-16">
      <div class="max-w-7xl mx-auto px-8">
        <h2 class="text-3xl lg:text-4xl font-bold text-center mb-12">
          ¿Por qué usar Reviews UC?
        </h2>

        <div class="grid md:grid-cols-3 gap-8">
          <!-- Feature 1 -->
          <div class="bg-white/10 backdrop-blur-sm border border-white/20 p-8 rounded-2xl hover:bg-white/15 transition-all duration-300">
            <div class="w-16 h-16 bg-uc-yellow rounded-2xl flex items-center justify-center mb-6">
              <span class="text-4xl">📝</span>
            </div>
            <h3 class="text-xl font-bold mb-4">Reseñas Auténticas</h3>
            <p class="text-white/80">
              Lee opiniones reales de estudiantes UC sobre carga académica, calidad docente y contenidos.
            </p>
          </div>

          <!-- Feature 2 -->
          <div class="bg-white/10 backdrop-blur-sm border border-white/20 p-8 rounded-2xl hover:bg-white/15 transition-all duration-300">
            <div class="w-16 h-16 bg-uc-yellow rounded-2xl flex items-center justify-center mb-6">
              <span class="text-4xl">🤖</span>
            </div>
            <h3 class="text-xl font-bold mb-4">Asistente con IA</h3>
            <p class="text-white/80">
              Pregunta al chatbot sobre cursos y recibe recomendaciones personalizadas basadas en reseñas reales.
            </p>
          </div>

          <!-- Feature 3 -->
          <div class="bg-white/10 backdrop-blur-sm border border-white/20 p-8 rounded-2xl hover:bg-white/15 transition-all duration-300">
            <div class="w-16 h-16 bg-uc-yellow rounded-2xl flex items-center justify-center mb-6">
              <span class="text-4xl">🔍</span>
            </div>
            <h3 class="text-xl font-bold mb-4">Búsqueda Avanzada</h3>
            <p class="text-white/80">
              Filtra por departamento, profesor, calificación y más para encontrar el curso perfecto para ti.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="max-w-7xl mx-auto px-8 py-16 text-center">
      <h2 class="text-3xl lg:text-4xl font-bold mb-6">
        ¿Listo para tomar mejores decisiones?
      </h2>
      <p class="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
        Únete a Reviews UC y ayuda a otros estudiantes compartiendo tu experiencia.
      </p>
      <NuxtLink
        to="/acceder"
        class="inline-block bg-uc-yellow hover:bg-yellow-500 text-uc-blue font-bold text-lg px-10 py-4 rounded-full transition-all duration-300 transform hover:scale-105 shadow-xl"
      >
        Comenzar Ahora
      </NuxtLink>
    </section>
  </div>
</template>

<script setup lang="ts">
const { isAuthenticated } = useAuth()

useHead({
  title: 'Reviews UC: Reseñas de Cursos de Ingeniería UC',
  meta: [
    { name: 'description', content: 'Plataforma de reseñas de cursos de Ingeniería UC. Lee experiencias de estudiantes y toma decisiones informadas.' }
  ]
})
</script>
