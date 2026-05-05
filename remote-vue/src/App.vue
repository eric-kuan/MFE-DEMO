<script setup lang="ts">
import TaskList from './components/TaskList.vue'
</script>

<template>
  <div class="app">
    <header>
      <h2>Remote Vue — 獨立運行模式</h2>
    </header>
    <main>
      <TaskList />
    </main>
  </div>
</template>

<style>
body {
  margin: 0;
  font-family: system-ui, sans-serif;
}

.app {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px;
}

header h2 {
  color: #42b983;
  border-bottom: 2px solid #42b983;
  padding-bottom: 8px;
}
</style>
