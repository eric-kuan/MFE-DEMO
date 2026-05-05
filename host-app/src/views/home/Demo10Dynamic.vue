<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { registerRemotes, loadRemote } from '@module-federation/runtime'

const remoteUrl = ref('http://localhost:5004/remoteEntry.js')
const remoteName = ref('dynamicRemote')
const moduleName = ref('DynamicWidget')
const loadedComponent = shallowRef<any>(null)
const loadStatus = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
const errorMessage = ref('')
const registered = ref(false)

const presets = [
  { label: 'Dynamic Remote — DynamicWidget（port 5004）', name: 'dynamicRemote', url: 'http://localhost:5004/remoteEntry.js', module: 'DynamicWidget', danger: false },
  { label: '不存在的 Remote（測試失敗）', name: 'fakeRemote', url: 'http://localhost:9999/remoteEntry.js', module: 'Anything', danger: true },
]

function selectPreset(preset: typeof presets[0]) {
  remoteUrl.value = preset.url
  remoteName.value = preset.name
  moduleName.value = preset.module
  // 切換 preset 時重置狀態
  if (loadStatus.value !== 'idle') {
    handleUnload()
  }
  registered.value = false
}

function getTimeStr() {
  const now = new Date()
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
}

const loadHistory = ref<{ time: string; name: string; module: string; success: boolean }[]>([])

async function handleLoad() {
  if (!remoteUrl.value || !remoteName.value || !moduleName.value) return

  loadStatus.value = 'loading'
  errorMessage.value = ''
  loadedComponent.value = null

  try {
    // 動態註冊（只需要註冊一次）
    if (!registered.value) {
      registerRemotes([
        {
          name: remoteName.value,
          entry: remoteUrl.value,
          type: 'module',
        },
      ])
      registered.value = true
    }

    const mod = await loadRemote(`${remoteName.value}/${moduleName.value}`)

    if (!mod) throw new Error('模組載入結果為空')

    const component = (mod as any).default || mod
    loadedComponent.value = component
    loadStatus.value = 'success'

    loadHistory.value = [
      { time: getTimeStr(), name: remoteName.value, module: moduleName.value, success: true },
      ...loadHistory.value,
    ]
  } catch (e: any) {
    loadStatus.value = 'error'
    errorMessage.value = e.message || '未知錯誤'
    registered.value = false

    loadHistory.value = [
      { time: getTimeStr(), name: remoteName.value, module: moduleName.value, success: false },
      ...loadHistory.value,
    ]
  }
}

function handleUnload() {
  loadedComponent.value = null
  loadStatus.value = 'idle'
  errorMessage.value = ''
  registered.value = false
}
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 10</span>
      <h2>動態載入 Remote <span class="demo-tech">Runtime API</span></h2>
      <p>Host 的 config 裡完全不知道這個 Remote 的存在 — 使用者在 runtime 輸入 URL，用 Module Federation 的 Runtime API 動態註冊並載入。元件一旦載入就被快取在瀏覽器記憶體中，即使 Remote server 之後斷線，已載入的元件仍然可以正常運作 — 使用者不會感受到 Remote 的短暫離線</p>
      <div class="demo10-flow">
        <div class="flow-step">
          <span class="flow-num">1</span>
          <span class="flow-text">輸入 Remote URL + 名稱</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">2</span>
          <span class="flow-text">registerRemotes() 動態註冊</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">3</span>
          <span class="flow-text">loadRemote() 載入模組</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">4</span>
          <span class="flow-text">渲染元件（或顯示錯誤）</span>
        </div>
      </div>
    </div>
  </div>

  <div class="content">
    <!-- 控制面板 -->
    <section class="panel control-panel">
      <div class="panel-header">
        <span class="framework-badge host-badge">Host</span>
        <span class="source">動態載入控制</span>
      </div>

      <div class="preset-section">
        <div class="preset-label">快速選擇：</div>
        <div class="preset-list">
          <button
            v-for="preset in presets"
            :key="preset.label"
            class="preset-btn"
            :class="{ danger: preset.danger }"
            @click="selectPreset(preset)"
          >
            {{ preset.label }}
          </button>
        </div>
      </div>

      <div class="input-group">
        <div class="input-row">
          <label>Remote Entry URL</label>
          <input v-model="remoteUrl" placeholder="http://localhost:5004/remoteEntry.js" />
        </div>
        <div class="input-row">
          <label>Remote Name（必須與 Remote 的 federation name 一致）</label>
          <input v-model="remoteName" placeholder="dynamicRemote" />
        </div>
        <div class="input-row">
          <label>模組名稱</label>
          <input v-model="moduleName" placeholder="DynamicWidget" />
        </div>
      </div>

      <div class="action-buttons">
        <button class="load-btn" @click="handleLoad" :disabled="loadStatus === 'loading' || !remoteUrl || !remoteName || !moduleName">
          {{ loadStatus === 'loading' ? '載入中...' : '載入元件' }}
        </button>
        <button class="unload-btn" @click="handleUnload" :disabled="loadStatus === 'idle'">
          卸載元件
        </button>
      </div>

      <div v-if="loadHistory.length > 0" class="history-section">
        <div class="history-label">載入記錄</div>
        <div class="history-list">
          <div v-for="(h, i) in loadHistory" :key="i" class="history-item" :class="{ fail: !h.success }">
            <span class="history-time">{{ h.time }}</span>
            <span class="history-status">{{ h.success ? '✓' : '✗' }}</span>
            <span class="history-info">{{ h.name }}/{{ h.module }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 渲染區 -->
    <section class="panel render-panel" :class="{
      'render-success': loadStatus === 'success',
      'render-error': loadStatus === 'error',
    }">
      <div class="panel-header">
        <span class="framework-badge" :class="{
          'badge-idle': loadStatus === 'idle',
          'badge-loading': loadStatus === 'loading',
          'badge-ok': loadStatus === 'success',
          'badge-err': loadStatus === 'error',
        }">
          {{ loadStatus === 'idle' ? '待命' : loadStatus === 'loading' ? '載入中' : loadStatus === 'success' ? '已載入' : '失敗' }}
        </span>
        <span class="source">動態渲染區 — Host config 裡不存在此 Remote</span>
      </div>

      <div v-if="loadStatus === 'idle'" class="render-idle">
        <div class="idle-icon">🔌</div>
        <div class="idle-text">等待動態載入</div>
        <div class="idle-hint">在左邊選擇 Remote，點擊「載入元件」</div>
        <div class="idle-note">
          <strong>注意：</strong>需要先啟動 Dynamic Remote server<br>
          <code>cd remote-vue && pnpm vite --config vite.config.dynamic.ts</code>
        </div>
      </div>

      <div v-else-if="loadStatus === 'loading'" class="render-loading">
        <div class="loading-spinner"></div>
        <div class="loading-text">正在動態註冊並載入 {{ remoteName }}/{{ moduleName }}...</div>
      </div>

      <div v-else-if="loadStatus === 'success' && loadedComponent">
        <component :is="loadedComponent" />
        <div class="cache-note">
          <span class="cache-icon">💾</span>
          <span class="cache-text">此元件已快取在記憶體中。即使現在關閉 Remote server（port 5004），此元件仍可正常運作，直到頁面重新整理為止。</span>
        </div>
      </div>

      <div v-else-if="loadStatus === 'error'" class="render-error-content">
        <div class="error-icon">❌</div>
        <div class="error-title">載入失敗</div>
        <div class="error-message">{{ errorMessage }}</div>
        <div class="error-url">{{ remoteUrl }}</div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.demo10-flow {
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

.control-panel {
  border-color: rgba(255, 215, 0, 0.4);
}

.host-badge {
  background: #ffd700 !important;
  color: #1e1e2e !important;
}

.preset-section {
  margin-bottom: 16px;
}

.preset-label {
  font-size: 0.82em;
  color: #a0a0a0;
  margin-bottom: 8px;
}

.preset-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.preset-btn {
  padding: 8px 12px;
  background: #2a2a3a;
  border: 1px solid #3a3a4a;
  border-radius: 6px;
  color: #c8c8c8;
  font-size: 0.82em;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
}

.preset-btn:hover {
  border-color: #5dade2;
  color: #5dade2;
}

.preset-btn.danger:hover {
  border-color: #e74c3c;
  color: #e74c3c;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 14px;
}

.input-row label {
  display: block;
  font-size: 0.78em;
  color: #a0a0a0;
  margin-bottom: 4px;
  font-weight: 600;
}

.input-row input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #3a3a4a;
  border-radius: 6px;
  background: #2a2a3a;
  color: #e0e0e0;
  font-size: 0.85em;
  font-family: monospace;
  box-sizing: border-box;
}

.input-row input::placeholder {
  color: #666;
}

.input-row input:focus {
  outline: none;
  border-color: #ffd700;
}

.action-buttons {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.load-btn {
  flex: 1;
  padding: 10px;
  border: none;
  border-radius: 6px;
  background: #5dade2;
  color: white;
  font-size: 0.88em;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.load-btn:hover:not(:disabled) {
  background: #3498db;
}

.load-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.unload-btn {
  padding: 10px 20px;
  border: 1px solid #3a3a4a;
  border-radius: 6px;
  background: #2a2a3a;
  color: #c8c8c8;
  font-size: 0.88em;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.unload-btn:hover:not(:disabled) {
  border-color: #e74c3c;
  color: #e74c3c;
}

.unload-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.history-section {
  border-top: 1px solid #2e2e3e;
  padding-top: 12px;
}

.history-label {
  font-size: 0.72em;
  font-weight: 700;
  color: #a0a0a0;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 100px;
  overflow-y: auto;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8em;
  padding: 4px 8px;
  border-radius: 4px;
  background: rgba(93, 173, 226, 0.05);
}

.history-item.fail {
  background: rgba(231, 76, 60, 0.05);
}

.history-time {
  color: #a0a0a0;
  font-family: monospace;
  font-size: 0.9em;
}

.history-status {
  font-weight: 700;
  color: #5dade2;
}

.history-item.fail .history-status {
  color: #e74c3c;
}

.history-info {
  color: #c8c8c8;
  font-family: monospace;
  font-size: 0.9em;
}

/* 渲染區 */
.render-panel {
  border-color: #3a3a4a;
}

.render-success {
  border-color: rgba(93, 173, 226, 0.4);
}

.render-error {
  border-color: rgba(231, 76, 60, 0.4);
}

.badge-idle { background: #3a3a4a !important; color: #a0a0a0 !important; }
.badge-loading { background: #5dade2 !important; color: white !important; }
.badge-ok { background: #5dade2 !important; color: white !important; }
.badge-err { background: #e74c3c !important; color: white !important; }

.render-idle {
  text-align: center;
  padding: 32px 16px;
}

.idle-icon {
  font-size: 2.5em;
  margin-bottom: 10px;
}

.idle-text {
  font-size: 1em;
  color: #a0a0a0;
  font-weight: 600;
  margin-bottom: 6px;
}

.idle-hint {
  font-size: 0.82em;
  color: #666;
  margin-bottom: 16px;
}

.idle-note {
  font-size: 0.8em;
  color: #a0a0a0;
  padding: 12px 16px;
  background: #16171d;
  border: 1px dashed #3a3a4a;
  border-radius: 6px;
  line-height: 1.7;
  text-align: left;
  display: inline-block;
}

.idle-note code {
  font-size: 0.9em;
  background: rgba(93, 173, 226, 0.1);
  color: #5dade2;
  padding: 2px 6px;
  border-radius: 3px;
}

.render-loading {
  text-align: center;
  padding: 40px 16px;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #2e2e3e;
  border-top-color: #5dade2;
  border-radius: 50%;
  margin: 0 auto 16px;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 0.88em;
  color: #a0a0a0;
}

.render-error-content {
  text-align: center;
  padding: 32px 16px;
}

.error-icon {
  font-size: 2.5em;
  margin-bottom: 10px;
}

.error-title {
  font-size: 1.15em;
  font-weight: 700;
  color: #e74c3c;
  margin-bottom: 8px;
}

.error-message {
  font-size: 0.85em;
  color: #c8c8c8;
  margin-bottom: 10px;
  line-height: 1.5;
  word-break: break-all;
}

.cache-note {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 16px;
  padding: 12px 14px;
  background: rgba(93, 173, 226, 0.06);
  border: 1px dashed rgba(93, 173, 226, 0.3);
  border-radius: 8px;
}

.cache-icon {
  font-size: 1.2em;
  flex-shrink: 0;
  margin-top: 1px;
}

.cache-text {
  font-size: 0.82em;
  color: #b8b8b8;
  line-height: 1.6;
}

.error-url {
  font-size: 0.8em;
  font-family: monospace;
  color: #a0a0a0;
  background: #2a2a3a;
  padding: 6px 12px;
  border-radius: 4px;
  display: inline-block;
}
</style>
