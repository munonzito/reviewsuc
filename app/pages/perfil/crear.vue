<template>
  <div class="bg-gradient-to-br from-gradient-start to-gradient-end min-h-screen flex items-center justify-center p-5">
    <div class="w-full max-w-md">
      <div class="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-white border border-white/20">
        <h1 class="text-3xl font-bold mb-2 text-center">Completa tu Perfil</h1>
        <p class="text-white/80 mb-6 text-center">
          Ayúdanos a conocerte mejor
        </p>

        <form @submit.prevent="handleSubmit">
          <!-- Name -->
          <div class="mb-4">
            <label class="block text-white font-semibold mb-2">
              Nombre Completo <span class="text-uc-yellow">*</span>
            </label>
            <input
              v-model="formData.name"
              type="text"
              placeholder="Ej: Juan Pérez"
              required
              class="w-full bg-white/20 placeholder-white/50 text-white rounded-lg py-3 px-4 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow"
            />
          </div>

          <!-- Degree -->
          <div class="mb-6">
            <label class="block text-white font-semibold mb-2">
              Carrera (opcional)
            </label>
            <select
              v-model="formData.degree"
              class="w-full bg-white/20 text-white rounded-lg py-3 px-4 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow cursor-pointer"
            >
              <option value="" class="bg-uc-blue">Selecciona tu carrera</option>
              <option value="Ingeniería Civil" class="bg-uc-blue">Ingeniería Civil</option>
              <option value="Ingeniería Comercial" class="bg-uc-blue">Ingeniería Comercial</option>
              <option value="Ingeniería Civil Industrial" class="bg-uc-blue">Ingeniería Civil Industrial</option>
              <option value="Ingeniería Civil en Computación" class="bg-uc-blue">Ingeniería Civil en Computación</option>
              <option value="Ingeniería Civil Eléctrica" class="bg-uc-blue">Ingeniería Civil Eléctrica</option>
              <option value="Ingeniería Civil Mecánica" class="bg-uc-blue">Ingeniería Civil Mecánica</option>
              <option value="Ingeniería Civil Química" class="bg-uc-blue">Ingeniería Civil Química</option>
              <option value="College" class="bg-uc-blue">College</option>
              <option value="Otra" class="bg-uc-blue">Otra</option>
            </select>
          </div>

          <!-- Error Message -->
          <div v-if="errorMessage" class="mb-4 bg-error-red/20 border-2 border-error-red rounded-lg p-3 text-white text-sm">
            {{ errorMessage }}
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-white hover:bg-gray-100 text-uc-blue font-bold text-lg py-4 rounded-full transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:scale-100"
          >
            <span v-if="loading">Guardando...</span>
            <span v-else>Continuar</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

definePageMeta({
  middleware: ['auth']
})

const router = useRouter()
const { user } = useAuth()

const formData = ref({
  name: '',
  degree: ''
})

const loading = ref(false)
const errorMessage = ref('')

const handleSubmit = async () => {
  if (loading.value) return

  loading.value = true
  errorMessage.value = ''

  try {
    // Update user profile in Firestore
    await $fetch(`/api/user/${user.value?.uid}`, {
      method: 'PATCH',
      body: {
        name: formData.value.name,
        degree: formData.value.degree || null,
        hasCompletedProfile: true
      }
    })

    // Navigate to courses
    await router.push('/cursos')
  } catch (e: any) {
    errorMessage.value = e.data?.statusMessage || 'Error al guardar el perfil'
  } finally {
    loading.value = false
  }
}
</script>
