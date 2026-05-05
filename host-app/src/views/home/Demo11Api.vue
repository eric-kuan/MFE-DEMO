<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const RemoteUserList = defineAsyncComponent(
  () => import('remoteVue/UserList')
)
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 11</span>
      <h2>Remote 自行呼叫 API <span class="demo-tech">fetch</span></h2>
      <p>Remote 元件可以自行呼叫外部 API 取得資料，不需要經過 Host。元件內部完整處理 loading、error、篩選等邏輯</p>
      <div class="demo11-flow">
        <div class="flow-step">
          <span class="flow-num">1</span>
          <span class="flow-text">Remote 元件 onMounted 時呼叫 fetch()</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">2</span>
          <span class="flow-text">直接打外部 API（randomuser.me）</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">3</span>
          <span class="flow-text">取得資料後在 Remote 內部渲染，Host 不介入</span>
        </div>
      </div>
      <div class="demo11-note">
        <strong>實務場景：</strong>如果 API 需要認證，Host 可以透過 props 傳入 <code>getToken()</code> callback，Remote 呼叫它取得 token 再帶進 API request header — token 的管理權仍在 Host 手上
      </div>
    </div>
  </div>

  <div class="content">
    <section class="panel vue-panel" style="grid-column: 1 / -1;">
      <div class="panel-header">
        <span class="framework-badge vue">Vue 3</span>
        <span class="source">UserList from remote-vue — 元件自行呼叫 API，Host 沒有傳入任何資料</span>
      </div>
      <Suspense>
        <template #default>
          <RemoteUserList />
        </template>
        <template #fallback>
          <div class="loading">載入中...</div>
        </template>
      </Suspense>
    </section>
  </div>
</template>

<style scoped>
.demo11-flow {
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

.demo11-note {
  font-size: 0.85em;
  color: #b8b8b8;
  line-height: 1.7;
  padding: 12px 16px;
  background: #1e1e2e;
  border-left: 3px solid #ffd700;
  border-radius: 4px;
}

.demo11-note code {
  font-size: 0.9em;
  background: rgba(66, 185, 131, 0.1);
  color: #42b983;
  padding: 1px 6px;
  border-radius: 3px;
}
</style>
