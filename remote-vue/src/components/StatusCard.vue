<script setup lang="ts">
export interface StatusCardProps {
  title: string
  value: number
  unit?: string
  color?: 'green' | 'red' | 'blue'
}

const props = withDefaults(defineProps<StatusCardProps>(), {
  unit: '',
  color: 'blue',
})

const colorMap = {
  green: '#42b983',
  red: '#e74c3c',
  blue: '#3498db',
}
</script>

<template>
  <div class="status-card" :style="{ borderColor: colorMap[props.color] }">
    <div class="title">{{ props.title }}</div>
    <div class="value" :style="{ color: colorMap[props.color] }">
      {{ props.value }}<span v-if="props.unit" class="unit">{{ props.unit }}</span>
    </div>
  </div>
</template>

<style scoped>
.status-card {
  font-family: system-ui, sans-serif;
  border: 2px solid;
  border-radius: 12px;
  padding: 16px 20px;
  min-width: 140px;
  text-align: center;
  background: #1e1e2e;
}

.title {
  font-size: 0.85em;
  color: #999;
  margin-bottom: 8px;
}

.value {
  font-size: 2em;
  font-weight: 700;
}

.unit {
  font-size: 0.5em;
  margin-left: 4px;
  opacity: 0.7;
}
</style>
