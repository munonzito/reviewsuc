<template>
  <div class="bg-gradient-to-br from-gradient-start to-gradient-end min-h-screen flex flex-col items-center justify-center p-5">
    <div class="w-full max-w-md mx-auto">
      <div class="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-white shadow-lg border border-white/20">
        <h1 class="text-3xl font-bold mb-2 text-center">
          {{ isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión' }}
        </h1>
        <p class="text-white/80 mb-6 text-center">
          {{ isRegistering 
            ? 'Únete a Reviews UC con tu correo institucional' 
            : 'Accede con tu cuenta de Reviews UC' 
          }}
        </p>

        <form @submit.prevent="handleSubmit">
          <!-- Name field (only for registration) -->
          <input
            v-if="isRegistering"
            v-model="name"
            type="text"
            placeholder="Tu nombre completo"
            class="w-full bg-white/20 placeholder-white/50 text-white rounded-lg py-3 px-4 mb-4 border border-transparent focus:outline-none focus:ring-2 focus:ring-white/50"
            :disabled="loading"
          />

          <!-- Email field -->
          <input
            v-model="email"
            type="email"
            placeholder="tu.correo@uc.cl"
            class="w-full bg-white/20 placeholder-white/50 text-white rounded-lg py-3 px-4 mb-4 border border-transparent focus:outline-none focus:ring-2 focus:ring-white/50"
            required
            :disabled="loading"
          />

          <!-- Password field -->
          <input
            v-model="password"
            type="password"
            :placeholder="isRegistering ? 'Crea una contraseña (mínimo 6 caracteres)' : 'Tu contraseña'"
            class="w-full bg-white/20 placeholder-white/50 text-white rounded-lg py-3 px-4 mb-4 border border-transparent focus:outline-none focus:ring-2 focus:ring-white/50"
            required
            :disabled="loading"
          />

          <!-- Submit button -->
          <button
            type="submit"
            :disabled="loading"
            class="bg-white text-uc-blue font-bold text-lg rounded-full w-full py-4 mt-2 shadow-lg transition-transform transform hover:scale-105 disabled:opacity-50 disabled:scale-100"
          >
            <span v-if="loading" class="flex items-center justify-center gap-2">
              <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isRegistering ? 'Creando cuenta...' : 'Iniciando sesión...' }}
            </span>
            <span v-else>{{ isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión' }}</span>
          </button>
        </form>

        <!-- Toggle between login and register -->
        <div class="mt-6 text-center">
          <button
            @click="toggleMode"
            class="text-white/80 hover:text-white text-sm underline transition-colors duration-200"
            :disabled="loading"
          >
            {{ isRegistering 
              ? '¿Ya tienes cuenta? Inicia sesión' 
              : '¿No tienes cuenta? Regístrate' 
            }}
          </button>
        </div>

        <!-- Error message -->
        <div v-if="errorMessage" class="mt-4 rounded-lg p-4 bg-error-red/20 border-2 border-error-red text-white">
          <p class="text-sm font-medium">{{ errorMessage }}</p>
        </div>

        <!-- Info box for UC email -->
        <div class="bg-white/10 border border-white/20 rounded-xl p-4 mt-4">
          <p class="text-white/90 text-sm text-left">
            ℹ️ Solo se permiten correos institucionales @uc.cl
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { signInWithEmailAndPassword } from 'firebase/auth'

definePageMeta({
  middleware: ['auth']
})

const { $auth } = useNuxtApp()
const router = useRouter()

const email = ref('')
const password = ref('')
const name = ref('')
const isRegistering = ref(false)
const loading = ref(false)
const errorMessage = ref('')

const toggleMode = () => {
  isRegistering.value = !isRegistering.value
  errorMessage.value = ''
}

const handleSubmit = async () => {
  if (loading.value) return

  errorMessage.value = ''
  loading.value = true

  try {
    if (isRegistering.value) {
      // Registration
      await $fetch('/api/auth/register', {
        method: 'POST',
        body: {
          email: email.value,
          password: password.value,
          name: name.value
        }
      })

      // After registration, sign in
      const userCredential = await signInWithEmailAndPassword($auth, email.value, password.value)
      const user = userCredential.user

      // Create session cookie
      const idToken = await user.getIdToken()
      await $fetch('/api/auth/sessionLogin', {
        method: 'POST',
        body: { idToken }
      })

      // Navigate to profile creation
      await router.push('/perfil/crear')
    } else {
      // Login
      const userCredential = await signInWithEmailAndPassword($auth, email.value, password.value)
      const user = userCredential.user

      // Create session cookie
      const idToken = await user.getIdToken()
      await $fetch('/api/auth/sessionLogin', {
        method: 'POST',
        body: { idToken }
      })

      // Navigate to courses
      await router.push('/cursos')
    }
  } catch (error: any) {
    console.error('Auth error:', error)
    
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
      errorMessage.value = 'Correo o contraseña incorrectos'
    } else if (error.code === 'auth/user-not-found') {
      errorMessage.value = 'No existe una cuenta con este correo'
    } else if (error.code === 'auth/email-already-in-use') {
      errorMessage.value = 'Este correo ya está registrado'
    } else if (error.data?.statusMessage) {
      errorMessage.value = error.data.statusMessage
    } else {
      errorMessage.value = isRegistering.value 
        ? 'Error al crear la cuenta. Intenta de nuevo.' 
        : 'Error al iniciar sesión. Intenta de nuevo.'
    }
  } finally {
    loading.value = false
  }
}
</script>
