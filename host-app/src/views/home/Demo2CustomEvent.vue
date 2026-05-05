<script setup lang="ts">
import { defineAsyncComponent, ref, onMounted, onUnmounted } from 'vue'

const RemoteStatusCard = defineAsyncComponent(
  () => import('remoteVue/StatusCard')
)

const taskCount = ref(0)
const onlineCount = ref(0)

function onTaskUpdated(e: Event) {
  taskCount.value = (e as CustomEvent).detail.count
}

function onMemberUpdated(e: Event) {
  onlineCount.value = (e as CustomEvent).detail.onlineCount
}

onMounted(() => {
  window.addEventListener('mfe:task-updated', onTaskUpdated)
  window.addEventListener('mfe:member-updated', onMemberUpdated)
})

onUnmounted(() => {
  window.removeEventListener('mfe:task-updated', onTaskUpdated)
  window.removeEventListener('mfe:member-updated', onMemberUpdated)
})
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 2</span>
      <h2>跨應用事件通訊 <span class="demo-tech">CustomEvent</span></h2>
      <p>Remote 元件透過瀏覽器原生 CustomEvent 將資料傳遞給 Host，StatusCard 即時顯示變化</p>
      <div class="demo2-flow">
        <div class="flow-step">
          <span class="flow-num">1</span>
          <span class="flow-text">Demo 1 的 Remote 元件資料變化（新增任務、切換成員狀態）</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">2</span>
          <span class="flow-text">Remote 發送 window.dispatchEvent(new CustomEvent(...))</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">3</span>
          <span class="flow-text">Host 監聽事件，取得 detail 中的資料</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">4</span>
          <span class="flow-text">Host 更新 StatusCard 的顯示</span>
        </div>
      </div>
    </div>
  </div>

  <div class="content">
    <!-- 事件說明 -->
    <section class="panel event-panel" style="grid-column: 1 / -1;">
      <div class="panel-header">
        <span class="framework-badge host-badge">Host</span>
        <span class="source">Host 監聽的 CustomEvent</span>
      </div>
      <div class="event-list">
        <div class="event-item">
          <div class="event-info">
            <div class="event-name-row">
              <span class="event-direction">Remote Vue →</span>
              <code class="event-name">mfe:task-updated</code>
            </div>
            <div class="event-detail">
              <span class="detail-label">detail:</span>
              <code class="detail-value">{ count: <span class="detail-live">{{ taskCount }}</span> }</code>
              <span class="detail-hint">← 回到 Demo 1 新增或刪除任務，這裡會即時更新</span>
            </div>
          </div>
        </div>
        <div class="event-item">
          <div class="event-info">
            <div class="event-name-row">
              <span class="event-direction">Remote Svelte →</span>
              <code class="event-name">mfe:member-updated</code>
            </div>
            <div class="event-detail">
              <span class="detail-label">detail:</span>
              <code class="detail-value">{ onlineCount: <span class="detail-live">{{ onlineCount }}</span> }</code>
              <span class="detail-hint">← 回到 Demo 1 切換成員上線狀態，這裡會即時更新</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>

  <div class="content">
    <section class="panel demo2-panel" style="grid-column: 1 / -1;">
      <div class="panel-header">
        <span class="framework-badge vue">Vue 3</span>
        <span class="source">StatusCard from remote-vue — 用上面監聽到的資料渲染</span>
      </div>
      <Suspense>
        <template #default>
          <div class="status-cards-inner">
            <RemoteStatusCard title="任務數量" :value="taskCount" unit="個" color="green" />
            <RemoteStatusCard title="上線人數" :value="onlineCount" unit="人" color="blue" />
            <RemoteStatusCard title="錯誤數" :value="0" unit="個" color="red" />
          </div>
        </template>
        <template #fallback>
          <div class="loading">載入 StatusCard 中...</div>
        </template>
      </Suspense>
    </section>
  </div>
</template>

<style scoped>
.demo2-flow {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  margin-bottom: 14px;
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

/* 事件說明 */
.event-panel {
  border-color: rgba(255, 215, 0, 0.4);
}

.host-badge {
  background: #ffd700 !important;
  color: #1e1e2e !important;
}

.event-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.event-item {
  padding: 14px 16px;
  background: #16171d;
  border: 1px solid #2e2e3e;
  border-radius: 8px;
}

.event-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.event-direction {
  font-size: 0.78em;
  color: #a0a0a0;
}

.event-name {
  font-size: 0.88em;
  background: rgba(255, 215, 0, 0.1);
  color: #ffd700;
  padding: 2px 10px;
  border-radius: 4px;
  font-weight: 600;
}

.event-detail {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.detail-label {
  font-size: 0.8em;
  color: #a0a0a0;
}

.detail-value {
  font-size: 0.85em;
  background: #2a2a3a;
  padding: 3px 10px;
  border-radius: 4px;
  color: #c8c8c8;
}

.detail-live {
  color: #42b983;
  font-weight: 700;
}

.detail-hint {
  font-size: 0.78em;
  color: #a0a0a0;
  font-family: system-ui, sans-serif;
}
</style>
