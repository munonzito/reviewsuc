<template>
  <div 
    class="flex gap-4 items-start w-full group"
    :class="message.role === 'user' ? 'flex-row-reverse' : 'flex-row'"
  >
    <!-- Assistant Avatar -->
    <div 
      v-if="message.role === 'assistant'"
      class="flex-shrink-0 w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shadow-sm border border-white/30"
    >
      <span class="text-sm">🤖</span>
    </div>

    <!-- User Avatar -->
    <div 
      v-if="message.role === 'user'"
      class="flex-shrink-0 w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shadow-sm border border-white/30"
    >
      <span class="text-sm">👤</span>
    </div>

    <!-- Message Bubble -->
    <div 
      class="relative px-5 py-3.5 max-w-[85%] sm:max-w-[80%] rounded-2xl shadow-sm transition-all duration-200"
      :class="message.role === 'user' 
        ? 'bg-white text-uc-blue rounded-tr-sm' 
        : 'bg-white/10 text-white border border-white/10 backdrop-blur-md rounded-tl-sm'"
    >
      <div 
        class="text-[15px] leading-relaxed max-w-none markdown-content"
        :class="message.role === 'user' ? 'font-medium' : 'font-light'"
        v-html="renderedContent"
      ></div>
      
      <!-- Time -->
      <div 
        class="text-[10px] mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute -bottom-5 w-max font-medium text-white/60"
        :class="message.role === 'user' ? 'right-0' : 'left-0'"
      >
        {{ formatTime(message.timestamp) }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ChatMessage } from '~/types/chat'

const props = defineProps<{
  message: ChatMessage
}>()

const { formatTime } = useDateFormat()

/**
 * Renders markdown to HTML
 * Supports: **bold**, bullet lists, line breaks
 */
const renderedContent = computed(() => {
  let html = props.message.content

  // Escape HTML to prevent XSS
  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

  // Convert **bold** to <strong>
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold">$1</strong>')

  // Convert bullet lists (- item)
  // First, identify lines that start with "- "
  const lines = html.split('\n')
  let inList = false
  const processedLines: string[] = []

  lines.forEach((line, index) => {
    const isBulletLine = /^\s*-\s+(.+)$/.test(line)
    
    if (isBulletLine) {
      const match = line.match(/^\s*-\s+(.+)$/)
      if (match) {
        if (!inList) {
          processedLines.push('<ul class="list-disc pl-5 my-2 space-y-1">')
          inList = true
        }
        processedLines.push(`<li class="leading-relaxed">${match[1]}</li>`)
      }
    } else {
      if (inList) {
        processedLines.push('</ul>')
        inList = false
      }
      processedLines.push(line)
    }

    // Close list at the end if still open
    if (index === lines.length - 1 && inList) {
      processedLines.push('</ul>')
    }
  })

  html = processedLines.join('\n')

  // Convert line breaks to <br>
  html = html.replace(/\n/g, '<br>')

  return html
})
</script>

<style scoped>
.markdown-content :deep(strong) {
  font-weight: 700;
}

.markdown-content :deep(ul) {
  list-style-type: disc;
  padding-left: 1.25rem;
  margin: 0.05rem 0;
}

.markdown-content :deep(li) {
  margin: 0.05rem 0;
  line-height: 1;
}
</style>
