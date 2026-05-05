<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps<{
  mountFn: (target: HTMLElement, props?: Record<string, any>) => { destroy: () => void }
  componentProps?: Record<string, any>
}>()

const container = ref<HTMLDivElement>()
let instance: { destroy: () => void } | null = null

function mountComponent() {
  if (!container.value || !props.mountFn) return
  instance?.destroy()
  instance = props.mountFn(container.value, props.componentProps || {})
}

onMounted(() => {
  mountComponent()
})

onUnmounted(() => {
  instance?.destroy()
  instance = null
})

// props 變化時重新掛載
watch(() => props.componentProps, () => {
  mountComponent()
}, { deep: true })
</script>

<template>
  <div ref="container"></div>
</template>
