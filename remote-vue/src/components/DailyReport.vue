<script setup lang="ts">
import { ref } from 'vue'

export interface DailyReportData {
  date: string
  item: string
  workers: number
  note: string
}

export interface DailyReportProps {
  onSubmit?: (data: DailyReportData) => void
}

const props = defineProps<DailyReportProps>()

const form = ref<DailyReportData>({
  date: new Date().toISOString().split('T')[0],
  item: '',
  workers: 0,
  note: '',
})

const submitted = ref(false)

function handleSubmit() {
  if (!form.value.item || !form.value.workers) return
  props.onSubmit?.({ ...form.value })
  submitted.value = true
  setTimeout(() => {
    submitted.value = false
    form.value = {
      date: new Date().toISOString().split('T')[0],
      item: '',
      workers: 0,
      note: '',
    }
  }, 1500)
}
</script>

<template>
  <div class="daily-report">
    <h3>施工日報</h3>
    <form @submit.prevent="handleSubmit">
      <div class="form-row">
        <label>日期</label>
        <input type="date" v-model="form.date" />
      </div>
      <div class="form-row">
        <label>工項名稱</label>
        <input type="text" v-model="form.item" placeholder="例如：鋼筋綁紮" />
      </div>
      <div class="form-row">
        <label>施工人數</label>
        <input type="number" v-model.number="form.workers" min="0" placeholder="0" />
      </div>
      <div class="form-row">
        <label>備註</label>
        <textarea v-model="form.note" placeholder="施工狀況說明..." rows="3"></textarea>
      </div>
      <button type="submit" class="submit-btn" :class="{ success: submitted }" :disabled="!form.item || !form.workers">
        {{ submitted ? '已送出 ✓' : '提交日報 →' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.daily-report {
  font-family: system-ui, sans-serif;
  color: #e0e0e0;
}

h3 {
  margin: 0 0 16px;
  font-size: 1.05em;
  color: #e0e0e0;
}

.form-row {
  margin-bottom: 14px;
}

.form-row label {
  display: block;
  font-size: 0.82em;
  color: #a0a0a0;
  margin-bottom: 6px;
  font-weight: 600;
}

.form-row input,
.form-row textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #3a3a4a;
  border-radius: 6px;
  background: #2a2a3a;
  color: #e0e0e0;
  font-size: 0.88em;
  font-family: inherit;
  box-sizing: border-box;
}

.form-row input::placeholder,
.form-row textarea::placeholder {
  color: #666;
}

.form-row input:focus,
.form-row textarea:focus {
  outline: none;
  border-color: #42b983;
}

.form-row textarea {
  resize: vertical;
}

.submit-btn {
  width: 100%;
  padding: 10px;
  border: none;
  border-radius: 6px;
  background: #42b983;
  color: white;
  font-size: 0.9em;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background: #38a373;
}

.submit-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.submit-btn.success {
  background: #2ecc71;
}
</style>
