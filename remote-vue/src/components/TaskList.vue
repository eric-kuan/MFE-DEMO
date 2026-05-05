<script setup lang="ts">
import { ref, watch } from 'vue'

interface Task {
  id: number
  text: string
  done: boolean
}

const tasks = ref<Task[]>([
  { id: 1, text: '評估 Module Federation 可行性', done: true },
  { id: 2, text: '建立 MFE Demo 架構', done: false },
  { id: 3, text: '整合跨框架元件', done: false },
])

const newTaskText = ref('')
let nextId = 4

function addTask() {
  const text = newTaskText.value.trim()
  if (!text) return
  tasks.value.push({ id: nextId++, text, done: false })
  newTaskText.value = ''
}

function removeTask(id: number) {
  tasks.value = tasks.value.filter((t) => t.id !== id)
}

function toggleTask(id: number) {
  const task = tasks.value.find((t) => t.id === id)
  if (task) task.done = !task.done
}

// 跨應用通訊：任務數量變化時通知 Host
watch(
  () => tasks.value.length,
  (count) => {
    window.dispatchEvent(
      new CustomEvent('mfe:task-updated', { detail: { count } })
    )
  },
  { immediate: true }
)
</script>

<template>
  <div class="task-list">
    <h3>📋 任務清單 <span class="badge">{{ tasks.length }}</span></h3>

    <div class="add-task">
      <input
        v-model="newTaskText"
        placeholder="新增任務..."
        @keyup.enter="addTask"
      />
      <button @click="addTask">新增</button>
    </div>

    <ul>
      <li v-for="task in tasks" :key="task.id" :class="{ done: task.done }">
        <label>
          <input
            type="checkbox"
            :checked="task.done"
            @change="toggleTask(task.id)"
          />
          <span>{{ task.text }}</span>
        </label>
        <button class="remove" @click="removeTask(task.id)">✕</button>
      </li>
    </ul>

    <p v-if="tasks.length === 0" class="empty">目前沒有任務</p>
  </div>
</template>

<style scoped>
.task-list {
  font-family: system-ui, sans-serif;
  color: var(--mfe-text, #e0e0e0);
}

h3 {
  margin: 0 0 12px;
  color: var(--mfe-text, #e0e0e0);
}

.badge {
  background: #42b983;
  color: white;
  border-radius: 12px;
  padding: 2px 10px;
  font-size: 0.8em;
  margin-left: 6px;
}

.add-task {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.add-task input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--mfe-input-border, #3a3a4a);
  border-radius: 6px;
  font-size: 14px;
  background-color: var(--mfe-input-bg, #2a2a3a);
  color: var(--mfe-text, #e0e0e0);
}

.add-task input::placeholder {
  color: var(--mfe-text-secondary, #888);
}

.add-task button {
  padding: 8px 16px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.add-task button:hover {
  background: #38a373;
}

ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid var(--mfe-border, #2e2e3e);
}

li.done span {
  text-decoration: line-through;
  color: var(--mfe-text-secondary, #666);
}

label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: var(--mfe-text, #e0e0e0);
}

.remove {
  background: none;
  border: none;
  color: #e74c3c;
  cursor: pointer;
  font-size: 16px;
  padding: 4px 8px;
}

.remove:hover {
  background: rgba(231, 76, 60, 0.15);
  border-radius: 4px;
}

.empty {
  color: var(--mfe-text-secondary, #666);
  text-align: center;
  padding: 20px;
}
</style>
