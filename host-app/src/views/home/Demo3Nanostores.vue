<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import SvelteWrapper from '../../components/SvelteWrapper.vue'

const RemoteNanoCounter = defineAsyncComponent(
  () => import('remoteVue/NanoCounter')
)

const mountNanoCounter = ref<any>(null)

async function loadSvelteNano() {
  try {
    const mod = await import('remoteSvelte/NanoCounter')
    mountNanoCounter.value = mod.mountNanoCounter
  } catch (e) {
    console.error('Failed to load NanoCounter:', e)
  }
}

loadSvelteNano()

// Host 直接操作共享狀態
const messageCount = ref(0)
const vueMessageCount = ref(0)
const svelteMessageCount = ref(0)
const sharedCount = ref(0)
let incrementFn: (() => void) | null = null
let decrementFn: (() => void) | null = null

async function loadSharedStore() {
  try {
    const store = await import('remoteVue/SharedStore')
    store.$messages.subscribe((msgs) => {
      messageCount.value = msgs.length
      vueMessageCount.value = msgs.filter((m) => m.from === 'vue').length
      svelteMessageCount.value = msgs.filter((m) => m.from === 'svelte').length
    })
    store.$count.subscribe((v) => {
      sharedCount.value = v
    })
    incrementFn = store.increment
    decrementFn = store.decrement
  } catch (e) {
    console.error('Failed to load SharedStore:', e)
  }
}

loadSharedStore()

function hostIncrement() { incrementFn?.() }
function hostDecrement() { decrementFn?.() }
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 3</span>
      <h2>跨框架共享狀態 <span class="demo-tech">nanostores</span></h2>
      <p>Vue、Svelte、Host 三方共享同一個 nanostores 實例 — 任一方修改資料，其他方即時同步</p>
      <div class="demo3-flow">
        <div class="flow-step">
          <span class="flow-num">1</span>
          <span class="flow-text">Remote Vue expose SharedStore（$count, $messages）</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">2</span>
          <span class="flow-text">nanostores 設為 shared singleton，三方拿到同一個實例</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">3</span>
          <span class="flow-text">任一方呼叫 increment() 或 sendMessage()，其他方透過 subscribe 即時收到</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 架構示意圖 -->
  <div class="diagram-section">
    <div class="diagram">
      <div class="diagram-nodes">
        <div class="diagram-node node-vue">
          <span class="node-tag">Remote Vue</span>
          <span class="node-framework">Vue 3 · :5001</span>
          <div class="node-actions">
            <code>import { $count, $messages } from './stores/shared'</code>
            <code>increment() / sendMessage()</code>
          </div>
        </div>

        <div class="diagram-node node-svelte">
          <span class="node-tag">Remote Svelte</span>
          <span class="node-framework">Svelte 5 · :5002</span>
          <div class="node-actions">
            <code>import { $count, $messages } from 'remoteVue/SharedStore'</code>
            <code>countStore.subscribe() / messagesStore.subscribe()</code>
          </div>
        </div>

        <div class="diagram-node node-host">
          <span class="node-tag">Host</span>
          <span class="node-framework">Vue 3 · :5003</span>
          <div class="node-actions">
            <code>import { $count, $messages } from 'remoteVue/SharedStore'</code>
            <code>$count.subscribe() / $messages.subscribe()</code>
          </div>
        </div>
      </div>

      <div class="diagram-center">
        <div class="diagram-line line-vue"></div>
        <div class="diagram-line line-svelte"></div>
        <div class="diagram-line line-host"></div>
        <div class="diagram-store">
          <div class="store-icon">🔗</div>
          <div class="store-label">SharedStore</div>
          <div class="store-atoms">
            <code>$count</code>
            <code>$messages</code>
          </div>
          <div class="store-note">singleton 實例</div>
        </div>
      </div>
    </div>
    <div class="diagram-key">
      <span class="key-item"><span class="key-dot key-dot-important"></span>關鍵設定：三個專案都需要 <code>shared: { nanostores: { singleton: true } }</code></span>
    </div>
  </div>

  <!-- Store 說明 -->
  <div class="content">
    <section class="panel store-panel" style="grid-column: 1 / -1;">
      <div class="panel-header">
        <span class="framework-badge store-badge">SharedStore</span>
        <span class="source">from remote-vue — 三方共享的狀態</span>
      </div>
      <div class="store-list">
        <div class="store-item">
          <div class="store-info">
            <div class="store-name-row">
              <code class="store-name">$count</code>
              <span class="store-type">atom&lt;number&gt;</span>
            </div>
            <div class="store-detail">
              <span class="detail-label">目前值：</span>
              <span class="detail-live">{{ sharedCount }}</span>
              <span class="detail-hint">← 在下方任一個計數器操作，這裡會即時同步</span>
            </div>
          </div>
        </div>
        <div class="store-item">
          <div class="store-info">
            <div class="store-name-row">
              <code class="store-name">$messages</code>
              <span class="store-type">atom&lt;ChatMessage[]&gt;</span>
            </div>
            <div class="store-detail">
              <span class="detail-label">目前訊息數：</span>
              <span class="detail-live">{{ messageCount }}</span>
              <span class="detail-sub">（Vue: {{ vueMessageCount }} / Svelte: {{ svelteMessageCount }}）</span>
              <span class="detail-hint">← 在下方聊天室發送訊息，這裡會即時同步</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>

  <div class="content">
    <section class="panel vue-panel">
      <div class="panel-header">
        <span class="framework-badge vue">Vue 3</span>
        <span class="source">NanoCounter from remote-vue</span>
      </div>
      <Suspense>
        <template #default>
          <RemoteNanoCounter />
        </template>
        <template #fallback>
          <div class="loading">載入中...</div>
        </template>
      </Suspense>
    </section>

    <section class="panel svelte-panel">
      <div class="panel-header">
        <span class="framework-badge svelte">Svelte 5</span>
        <span class="source">NanoCounter from remote-svelte</span>
      </div>
      <SvelteWrapper
        v-if="mountNanoCounter"
        :mount-fn="mountNanoCounter"
      />
      <div v-else class="loading">載入中...</div>
    </section>

    <section class="panel demo3-stats-panel" style="grid-column: 1 / -1;">
      <div class="panel-header">
        <span class="framework-badge nano-badge">Host</span>
        <span class="source">Host 直接 subscribe nanostores — 證明 Host 也是共享狀態的一員</span>
      </div>
      <div class="stats stats-inline">
        <div class="stat">
          <span class="stat-label">共享計數器</span>
          <button class="host-ctrl-btn" @click="hostDecrement">−</button>
          <span class="stat-value nano-color">{{ sharedCount }}</span>
          <button class="host-ctrl-btn" @click="hostIncrement">+</button>
          <span class="stat-hint">← Host 也能操作，上方 Vue 和 Svelte 的計數器會同步</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat">
          <span class="stat-label">總訊息數</span>
          <span class="stat-value nano-color">{{ messageCount }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Vue 發送</span>
          <span class="stat-value vue-color">{{ vueMessageCount }}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Svelte 發送</span>
          <span class="stat-value svelte-color">{{ svelteMessageCount }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.demo3-flow {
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

/* 架構示意圖 */
.diagram-section {
  padding: 0 24px 8px;
}

.diagram {
  background: #1e1e2e;
  border: 1px solid #2e2e3e;
  border-radius: 12px;
  padding: 24px;
  position: relative;
}

.diagram-nodes {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.diagram-node {
  padding: 14px 16px;
  border-radius: 10px;
  border: 2px solid #3a3a4a;
  text-align: center;
}

.node-vue {
  border-color: rgba(66, 185, 131, 0.5);
  background: rgba(66, 185, 131, 0.04);
}

.node-svelte {
  border-color: rgba(156, 39, 176, 0.5);
  background: rgba(156, 39, 176, 0.04);
}

.node-host {
  border-color: rgba(255, 215, 0, 0.5);
  background: rgba(255, 215, 0, 0.04);
}

.node-tag {
  display: inline-block;
  font-size: 0.7em;
  font-weight: 800;
  padding: 2px 10px;
  border-radius: 4px;
  letter-spacing: 1px;
  margin-bottom: 4px;
}

.node-vue .node-tag {
  background: #42b983;
  color: white;
}

.node-svelte .node-tag {
  background: #9c27b0;
  color: white;
}

.node-host .node-tag {
  background: #ffd700;
  color: #1e1e2e;
}

.node-framework {
  display: block;
  font-size: 0.78em;
  color: #a0a0a0;
  margin-bottom: 10px;
}

.node-actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.node-actions code {
  font-size: 0.68em;
  background: rgba(255, 255, 255, 0.04);
  color: #b8b8b8;
  padding: 3px 6px;
  border-radius: 3px;
  text-align: left;
}

.diagram-center {
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  padding: 8px 0;
}

.diagram-store {
  text-align: center;
  padding: 16px 24px;
  background: rgba(255, 215, 0, 0.06);
  border: 2px dashed rgba(255, 215, 0, 0.4);
  border-radius: 12px;
  position: relative;
  z-index: 1;
}

.store-icon {
  font-size: 1.5em;
  margin-bottom: 4px;
}

.store-label {
  font-size: 0.95em;
  font-weight: 700;
  color: #ffd700;
  margin-bottom: 8px;
}

.store-atoms {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-bottom: 6px;
}

.store-atoms code {
  font-size: 0.78em;
  background: rgba(255, 215, 0, 0.1);
  color: #ffd700;
  padding: 2px 10px;
  border-radius: 4px;
}

.store-note {
  font-size: 0.7em;
  color: #a0a0a0;
}

.diagram-line {
  display: none;
}

.diagram-key {
  margin-top: 12px;
  text-align: center;
}

.key-item {
  font-size: 0.8em;
  color: #b8b8b8;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.key-item code {
  font-size: 0.9em;
  background: rgba(255, 215, 0, 0.1);
  color: #ffd700;
  padding: 2px 8px;
  border-radius: 3px;
}

.key-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.key-dot-important {
  background: #ffd700;
  box-shadow: 0 0 6px rgba(255, 215, 0, 0.5);
}

@media (max-width: 768px) {
  .diagram-nodes {
    grid-template-columns: 1fr;
  }
}

/* Store 說明 */
.store-panel {
  border-color: rgba(255, 215, 0, 0.4);
}

.store-badge {
  background: #ffd700 !important;
  color: #1e1e2e !important;
}

.store-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.store-item {
  padding: 14px 16px;
  background: #16171d;
  border: 1px solid #2e2e3e;
  border-radius: 8px;
}

.store-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.store-name {
  font-size: 0.92em;
  background: rgba(255, 215, 0, 0.1);
  color: #ffd700;
  padding: 2px 10px;
  border-radius: 4px;
  font-weight: 600;
}

.store-type {
  font-size: 0.78em;
  color: #a0a0a0;
  font-family: monospace;
}

.store-detail {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.detail-label {
  font-size: 0.82em;
  color: #a0a0a0;
}

.detail-live {
  font-size: 1.1em;
  font-weight: 700;
  color: #42b983;
}

.detail-sub {
  font-size: 0.78em;
  color: #a0a0a0;
}

.detail-hint {
  font-size: 0.78em;
  color: #a0a0a0;
}
</style>
