<template>
  <div class="flex items-center gap-1">
    <button
      v-for="star in 5"
      :key="star"
      @click="handleClick(star)"
      :disabled="readonly"
      type="button"
      class="transition-transform hover:scale-110 disabled:cursor-default"
      :class="{ 'cursor-pointer': !readonly }"
    >
      <span 
        class="text-2xl"
        :class="star <= modelValue ? 'text-uc-yellow' : 'text-white/30'"
      >
        {{ star <= modelValue ? '⭐' : '☆' }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: number
  readonly?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
}>()

const handleClick = (star: number) => {
  if (!props.readonly) {
    emit('update:modelValue', star)
  }
}
</script>
