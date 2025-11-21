<template>
  <div class="space-y-4">
    <!-- Search Input -->
    <div class="relative">
      <input
        v-model="localSearch"
        type="text"
        placeholder="Buscar por nombre o código de curso..."
        class="w-full bg-white/20 backdrop-blur-sm placeholder-white/50 text-white rounded-lg py-3 px-4 pr-10 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow focus:border-transparent"
        @input="handleSearch"
      />
      <span class="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60">
        🔍
      </span>
    </div>

    <!-- Filters Row -->
    <div class="flex flex-wrap gap-4">
      <!-- Department Filter -->
      <select
        v-model="localDepartment"
        class="bg-white/20 backdrop-blur-sm text-white rounded-lg py-2 px-4 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow cursor-pointer"
        @change="handleFilterChange"
      >
        <option value="" class="bg-uc-blue text-white">Todos los departamentos</option>
        <option value="Computación" class="bg-uc-blue text-white">Computación</option>
        <option value="Matemáticas" class="bg-uc-blue text-white">Matemáticas</option>
        <option value="Física" class="bg-uc-blue text-white">Física</option>
        <option value="Economía" class="bg-uc-blue text-white">Economía</option>
        <option value="Industrial" class="bg-uc-blue text-white">Industrial</option>
      </select>

      <!-- Sort By -->
      <select
        v-model="localSortBy"
        class="bg-white/20 backdrop-blur-sm text-white rounded-lg py-2 px-4 border border-white/30 focus:outline-none focus:ring-2 focus:ring-uc-yellow cursor-pointer"
        @change="handleFilterChange"
      >
        <option value="name" class="bg-uc-blue text-white">Ordenar por nombre</option>
        <option value="code" class="bg-uc-blue text-white">Ordenar por código</option>
        <option value="averageRating" class="bg-uc-blue text-white">Mejor calificados</option>
        <option value="totalReviews" class="bg-uc-blue text-white">Más reseñas</option>
      </select>

      <!-- Clear Filters Button -->
      <button
        v-if="hasActiveFilters"
        @click="clearFilters"
        class="bg-white/10 hover:bg-white/20 text-white rounded-lg py-2 px-4 border border-white/30 transition-colors duration-200"
      >
        Limpiar filtros
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

const props = defineProps<{
  search?: string
  department?: string
  sortBy?: string
}>()

const emit = defineEmits<{
  (e: 'update:search', value: string): void
  (e: 'update:department', value: string): void
  (e: 'update:sortBy', value: string): void
  (e: 'filter'): void
}>()

const localSearch = ref(props.search || '')
const localDepartment = ref(props.department || '')
const localSortBy = ref(props.sortBy || 'name')

let searchTimeout: NodeJS.Timeout

const handleSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    emit('update:search', localSearch.value)
    emit('filter')
  }, 300) // Debounce search
}

const handleFilterChange = () => {
  emit('update:department', localDepartment.value)
  emit('update:sortBy', localSortBy.value)
  emit('filter')
}

const hasActiveFilters = computed(() => {
  return localSearch.value !== '' || localDepartment.value !== '' || localSortBy.value !== 'name'
})

const clearFilters = () => {
  localSearch.value = ''
  localDepartment.value = ''
  localSortBy.value = 'name'
  emit('update:search', '')
  emit('update:department', '')
  emit('update:sortBy', 'name')
  emit('filter')
}

// Watch for external prop changes
watch(() => props.search, (newVal) => {
  if (newVal !== undefined) localSearch.value = newVal
})

watch(() => props.department, (newVal) => {
  if (newVal !== undefined) localDepartment.value = newVal
})

watch(() => props.sortBy, (newVal) => {
  if (newVal !== undefined) localSortBy.value = newVal
})
</script>
