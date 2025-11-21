<template>
  <nav class="bg-gradient-to-r from-uc-blue to-uc-light-blue backdrop-blur-lg border-b border-white/10 sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-6 lg:px-12">
      <div class="flex items-center justify-between h-16">
        <!-- Logo and Brand -->
        <NuxtLink to="/" class="flex items-center gap-3">
          <div class="w-10 h-10 bg-uc-yellow rounded-full flex items-center justify-center font-bold text-uc-blue">
            UC
          </div>
          <span class="text-white text-xl font-bold">Reviews UC</span>
        </NuxtLink>

        <!-- Navigation Links (Desktop) -->
        <div class="hidden md:flex items-center gap-6">
          <NuxtLink 
            to="/cursos"
            class="text-white/90 hover:text-white transition-colors duration-200 font-medium"
          >
            Cursos
          </NuxtLink>
          <NuxtLink 
            v-if="isAuthenticated"
            to="/chat"
            class="text-white/90 hover:text-white transition-colors duration-200 font-medium"
          >
            Asistente IA
          </NuxtLink>
        </div>

        <!-- User Actions -->
        <div class="flex items-center gap-4">
          <template v-if="isAuthenticated">
            <NuxtLink
              to="/perfil"
              class="text-white/90 hover:text-white transition-colors duration-200 font-medium"
            >
              Mi Perfil
            </NuxtLink>
            <button
              @click="handleLogout"
              class="bg-white/20 hover:bg-white/30 text-white font-medium px-4 py-2 rounded-lg transition-colors duration-200"
            >
              Salir
            </button>
          </template>
          <template v-else>
            <NuxtLink
              to="/acceder"
              class="bg-white hover:bg-gray-100 text-uc-blue font-bold px-6 py-2 rounded-full transition-all duration-300 transform hover:scale-105"
            >
              Acceder
            </NuxtLink>
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { signOut } from 'firebase/auth'

const { $auth } = useNuxtApp()
const { isAuthenticated } = useAuth()
const router = useRouter()

const handleLogout = async () => {
  try {
    await signOut($auth)
    await $fetch('/api/auth/sessionLogout', { method: 'POST' })
    await router.push('/')
  } catch (error) {
    console.error('Error signing out:', error)
  }
}
</script>
