<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const pages = [
  {
    label: '工程日誌',
    desc: 'Vue Remote 提供的頁面',
    path: '/vue/page-a',
    framework: 'Vue 3',
    badgeClass: 'vue',
    panelClass: 'vue-panel',
  },
  {
    label: '材料清單',
    desc: 'Svelte Remote 提供的頁面',
    path: '/svelte/page-a',
    framework: 'Svelte 5',
    badgeClass: 'svelte',
    panelClass: 'svelte-panel',
  },
  {
    label: '開發筆記',
    desc: 'Host 本地的頁面',
    path: '/memo',
    framework: 'Host',
    badgeClass: 'host',
    panelClass: 'host-panel',
  },
]

function handleNavigate(path: string) {
  router.push(path)
}
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 5</span>
      <h2>路由跳轉 <span class="demo-tech">onNavigate callback</span></h2>
      <p>Remote 元件不直接操作瀏覽器的 URL — 它透過 Host 傳入的 callback 函式「請求」導航，路由控制權完全在 Host 手上</p>
      <div class="demo5-flow">
        <div class="flow-step">
          <span class="flow-num">1</span>
          <span class="flow-text">Remote 元件內的按鈕被點擊</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">2</span>
          <span class="flow-text">Remote 呼叫 onNavigate({ path })</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">3</span>
          <span class="flow-text">Host 收到 callback，執行 router.push()</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">4</span>
          <span class="flow-text">Host 的 router 渲染目標頁面</span>
        </div>
      </div>
    </div>
  </div>
  <div class="content three-cols">
    <div v-for="page in pages" :key="page.path" class="panel-with-props">
      <div class="props-display">
        <div class="props-title">Host 傳入的 Props</div>
        <div class="props-code">
          <div class="prop-line">
            <span class="prop-name">onNavigate</span>
            <span class="prop-eq">=</span>
            <span class="prop-value">callback</span>
          </div>
          <div class="prop-line">
            <span class="prop-hint">Remote 傳回 { path: "{{ page.path }}" }</span>
          </div>
        </div>
      </div>
      <section class="panel" :class="page.panelClass">
        <div class="panel-header">
          <span class="framework-badge" :class="page.badgeClass">{{ page.framework }}</span>
          <span class="source">{{ page.desc }}</span>
        </div>
        <div class="nav-card">
          <div class="nav-card-label">{{ page.label }}</div>
          <div class="nav-card-path">{{ page.path }}</div>
          <button class="nav-card-btn" @click="handleNavigate(page.path)">
            前往頁面 →
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.demo5-flow {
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

.three-cols {
  grid-template-columns: 1fr 1fr 1fr !important;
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

.host-panel {
  border-color: rgba(255, 215, 0, 0.4);
}

.host {
  background: #ffd700 !important;
  color: #1e1e2e !important;
}

.nav-card {
  text-align: center;
  padding: 20px 12px;
}

.nav-card-label {
  font-size: 1.15em;
  font-weight: 700;
  color: #e0e0e0;
  margin-bottom: 8px;
}

.nav-card-path {
  font-size: 0.8em;
  font-family: monospace;
  color: #a0a0a0;
  margin-bottom: 16px;
}

.nav-card-btn {
  padding: 8px 20px;
  border: 1px solid #3a3a4a;
  border-radius: 6px;
  background: #2a2a3a;
  color: #e0e0e0;
  font-size: 0.88em;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-card-btn:hover {
  background: #3a3a4a;
  border-color: #42b983;
  color: #42b983;
}

@media (max-width: 768px) {
  .three-cols {
    grid-template-columns: 1fr !important;
  }
}
</style>
