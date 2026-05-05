<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'

const RemoteDailyReport = defineAsyncComponent(
  () => import('remoteVue/DailyReport')
)

interface ReportData {
  date: string
  item: string
  workers: number
  note: string
}

const receivedReports = ref<ReportData[]>([])

function handleSubmit(data: ReportData) {
  receivedReports.value = [data, ...receivedReports.value]
}
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 8</span>
      <h2>表單提交 <span class="demo-tech">onSubmit callback</span></h2>
      <p>Remote 元件收集表單資料，透過 Host 傳入的 onSubmit callback 將資料回傳給 Host 處理 — 資料流從 Remote 回流到 Host</p>
      <div class="demo8-flow">
        <div class="flow-step">
          <span class="flow-num">1</span>
          <span class="flow-text">使用者在 Remote 元件填寫表單</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">2</span>
          <span class="flow-text">按提交 → Remote 呼叫 onSubmit(formData)</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">3</span>
          <span class="flow-text">Host 收到資料，顯示在右側清單</span>
        </div>
      </div>
    </div>
  </div>

  <div class="content">
    <div class="panel-with-props">
      <div class="props-display">
        <div class="props-title">Host 傳入的 Props → Vue Remote</div>
        <div class="props-code">
          <div class="prop-line">
            <span class="prop-name">:on-submit</span>
            <span class="prop-eq">=</span>
            <span class="prop-value">callback</span>
            <span class="prop-hint">← Remote 呼叫時傳回 { date, item, workers, note }</span>
          </div>
        </div>
      </div>
      <section class="panel vue-panel">
        <div class="panel-header">
          <span class="framework-badge vue">Vue 3</span>
          <span class="source">DailyReport from remote-vue</span>
        </div>
        <Suspense>
          <template #default>
            <RemoteDailyReport :on-submit="handleSubmit" />
          </template>
          <template #fallback>
            <div class="loading">載入中...</div>
          </template>
        </Suspense>
      </section>
    </div>

    <section class="panel received-panel">
      <div class="panel-header">
        <span class="framework-badge host-badge">Host</span>
        <span class="source">Host 收到的回報資料（{{ receivedReports.length }} 筆）</span>
      </div>
      <div v-if="receivedReports.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-text">尚未收到任何回報</div>
        <div class="empty-hint">在左邊填寫表單並提交，資料會透過 callback 傳回這裡</div>
      </div>
      <div v-else class="report-list">
        <div v-for="(report, i) in receivedReports" :key="i" class="report-item">
          <div class="report-header">
            <span class="report-date">{{ report.date }}</span>
            <span class="report-workers">{{ report.workers }} 人</span>
          </div>
          <div class="report-item-name">{{ report.item }}</div>
          <div v-if="report.note" class="report-note">{{ report.note }}</div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.demo8-flow {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.flow-step {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: #1e1e2e;
  border: 1px solid #2e2e3e;
  border-radius: 6px;
}

.flow-num {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(255, 215, 0, 0.15);
  color: #ffd700;
  font-size: 0.7em;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.flow-text {
  font-size: 0.78em;
  color: #b8b8b8;
}

.flow-arrow {
  color: #a0a0a0;
  font-size: 0.9em;
  flex-shrink: 0;
}

.panel-with-props {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.props-display {
  padding: 12px 14px;
  background: #1a1a2a;
  border: 1px solid #ffd700;
  border-radius: 8px;
  font-family: monospace;
}

.props-title {
  font-size: 0.7em;
  font-weight: 700;
  color: #a0a0a0;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
  font-family: system-ui, sans-serif;
}

.props-code {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.prop-line {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8em;
}

.prop-name {
  color: #ce93d8;
}

.prop-eq {
  color: #a0a0a0;
}

.prop-value {
  color: #42b983;
}

.prop-hint {
  font-size: 0.85em;
  color: #a0a0a0;
  font-family: system-ui, sans-serif;
}

.received-panel {
  border-color: rgba(255, 215, 0, 0.4);
}

.host-badge {
  background: #ffd700 !important;
  color: #1e1e2e !important;
}

.empty-state {
  text-align: center;
  padding: 32px 16px;
}

.empty-icon {
  font-size: 2em;
  margin-bottom: 10px;
}

.empty-text {
  font-size: 1em;
  color: #a0a0a0;
  font-weight: 600;
  margin-bottom: 6px;
}

.empty-hint {
  font-size: 0.82em;
  color: #666;
}

.report-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 360px;
  overflow-y: auto;
}

.report-item {
  padding: 12px 14px;
  background: #16171d;
  border: 1px solid #2e2e3e;
  border-radius: 8px;
}

.report-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}

.report-date {
  font-size: 0.8em;
  color: #a0a0a0;
  font-family: monospace;
}

.report-workers {
  font-size: 0.8em;
  color: #42b983;
  font-weight: 600;
}

.report-item-name {
  font-size: 0.95em;
  color: #e0e0e0;
  font-weight: 600;
  margin-bottom: 4px;
}

.report-note {
  font-size: 0.82em;
  color: #a0a0a0;
  line-height: 1.5;
}
</style>
