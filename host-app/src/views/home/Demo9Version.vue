<script setup lang="ts">
import { defineAsyncComponent, ref, onMounted } from 'vue'

const RemoteSystemInfo = defineAsyncComponent(
  () => import('remoteVue/SystemInfo')
)

interface RemoteVersionInfo {
  name: string
  version: string
  minHostVersion: string
}

const scenarios = [
  { label: '相容', value: 'compatible' as const, hostVer: '1.1.0' },
  { label: '警告', value: 'warning' as const, hostVer: '2.0.0' },
  { label: '不相容', value: 'incompatible' as const, hostVer: '0.9.0' },
]

const currentScenario = ref<'compatible' | 'warning' | 'incompatible'>('compatible')
const currentHostVersion = ref('1.1.0')
const remoteInfo = ref<RemoteVersionInfo | null>(null)
const checkMessage = ref('')

function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1
    if ((pa[i] || 0) < (pb[i] || 0)) return -1
  }
  return 0
}

function switchScenario(value: 'compatible' | 'warning' | 'incompatible') {
  currentScenario.value = value
  const s = scenarios.find(s => s.value === value)!
  currentHostVersion.value = s.hostVer

  if (!remoteInfo.value) return

  const info = remoteInfo.value
  if (value === 'compatible') {
    checkMessage.value = `Host v${s.hostVer} ≥ Remote 要求的 v${info.minHostVersion}，版本完全相容`
  } else if (value === 'warning') {
    checkMessage.value = `Host v${s.hostVer} 主版本與 Remote v${info.version} 不一致，部分 API 可能有差異`
  } else {
    checkMessage.value = `Host v${s.hostVer} 低於 Remote 要求的最低版本 v${info.minHostVersion}，拒絕載入`
  }
}

onMounted(async () => {
  try {
    const mod = await import('remoteVue/version')
    remoteInfo.value = mod.remoteVersion
    switchScenario('compatible')
  } catch (e) {
    console.error('Failed to load version info:', e)
  }
})
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 9</span>
      <h2>版本相容性檢查</h2>
      <p>Host 載入 Remote 後，檢查 Remote 暴露的版本資訊，根據 SemVer 規則決定是否渲染元件</p>
      <div class="demo9-flow">
        <div class="flow-step">
          <span class="flow-num">1</span>
          <span class="flow-text">Host 從 Remote 取得版本資訊</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">2</span>
          <span class="flow-text">比對 Host 版本 vs Remote 要求的最低版本</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">3</span>
          <span class="flow-text">相容 → 渲染 / 警告 → 渲染但提示 / 不相容 → 拒絕渲染</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 情境切換 -->
  <div class="scenario-section">
    <div class="scenario-switcher">
      <span class="scenario-label">模擬 Host 版本：</span>
      <button
        v-for="s in scenarios"
        :key="s.value"
        class="scenario-btn"
        :class="[s.value, { active: currentScenario === s.value }]"
        @click="switchScenario(s.value)"
      >
        {{ s.label }}（v{{ s.hostVer }}）
      </button>
    </div>
  </div>

  <div class="content">
    <!-- 版本資訊 -->
    <section class="panel version-panel">
      <div class="panel-header">
        <span class="framework-badge vue">Remote Vue</span>
        <span class="source">版本資訊（由 Remote 暴露）</span>
      </div>
      <div v-if="remoteInfo" class="version-info">
        <div class="ver-grid">
          <div class="ver-cell">
            <span class="ver-cell-label">Remote 版本</span>
            <span class="ver-cell-value">v{{ remoteInfo.version }}</span>
          </div>
          <div class="ver-cell">
            <span class="ver-cell-label">要求 Host 最低版本</span>
            <span class="ver-cell-value">≥ v{{ remoteInfo.minHostVersion }}</span>
          </div>
          <div class="ver-cell" :class="'ver-cell-' + currentScenario">
            <span class="ver-cell-label">目前 Host 版本（模擬）</span>
            <span class="ver-cell-value ver-highlight" :class="'ver-' + currentScenario">v{{ currentHostVersion }}</span>
          </div>
          <div class="ver-cell ver-cell-formula" :class="'ver-cell-' + currentScenario">
            <span class="ver-cell-label">版本比對</span>
            <span class="ver-formula">
              <span class="ver-formula-host" :class="'ver-' + currentScenario">v{{ currentHostVersion }}</span>
              <span class="ver-formula-op">{{ currentScenario === 'incompatible' ? '<' : '≥' }}</span>
              <span class="ver-formula-min">v{{ remoteInfo.minHostVersion }}</span>
              <span class="ver-formula-result" :class="'ver-' + currentScenario">
                → {{ currentScenario === 'compatible' ? '通過' : currentScenario === 'warning' ? '通過（主版本不一致）' : '未通過' }}
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- 實際載入結果 -->
    <section class="panel result-panel" :class="'result-' + currentScenario">
      <div class="panel-header">
        <span class="framework-badge" :class="currentScenario === 'compatible' ? 'badge-ok' : currentScenario === 'warning' ? 'badge-warn' : 'badge-err'">
          {{ currentScenario === 'compatible' ? '✅ 相容' : currentScenario === 'warning' ? '⚠️ 警告' : '❌ 不相容' }}
        </span>
        <span class="source">{{ checkMessage }}</span>
      </div>

      <!-- 相容：正常渲染 -->
      <div v-if="currentScenario === 'compatible'">
        <Suspense>
          <template #default>
            <RemoteSystemInfo />
          </template>
          <template #fallback>
            <div class="loading">載入中...</div>
          </template>
        </Suspense>
      </div>

      <!-- 警告：渲染但有警告橫幅 -->
      <div v-else-if="currentScenario === 'warning'">
        <div class="warn-banner">
          ⚠️ Host 與 Remote 主版本不一致，元件仍可使用但可能有未預期的行為。建議雙方協調版本升級。
        </div>
        <Suspense>
          <template #default>
            <RemoteSystemInfo />
          </template>
          <template #fallback>
            <div class="loading">載入中...</div>
          </template>
        </Suspense>
      </div>

      <!-- 不相容：拒絕渲染 -->
      <div v-else class="blocked-content">
        <div class="blocked-icon">🚫</div>
        <div class="blocked-title">Remote 元件已被攔截</div>
        <div class="blocked-desc">
          Host 版本 v{{ currentHostVersion }} 低於 Remote 要求的最低版本 v{{ remoteInfo?.minHostVersion }}。
          為避免不可預期的錯誤，Host 拒絕渲染此元件。
        </div>
        <div class="blocked-action">
          請升級 Host 至 v{{ remoteInfo?.minHostVersion }} 以上
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.demo9-flow {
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

/* 情境切換 */
.scenario-section {
  padding: 0 24px;
  margin-bottom: 8px;
}

.scenario-switcher {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.scenario-label {
  font-size: 0.88em;
  color: #a0a0a0;
}

.scenario-btn {
  padding: 6px 16px;
  border: 1px solid #3a3a4a;
  border-radius: 6px;
  background: #2a2a3a;
  color: #c8c8c8;
  font-size: 0.85em;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.scenario-btn.active.compatible {
  background: rgba(66, 185, 131, 0.15);
  border-color: #42b983;
  color: #42b983;
}

.scenario-btn.active.warning {
  background: rgba(243, 156, 18, 0.15);
  border-color: #f39c12;
  color: #f39c12;
}

.scenario-btn.active.incompatible {
  background: rgba(231, 76, 60, 0.15);
  border-color: #e74c3c;
  color: #e74c3c;
}

/* 版本資訊 */
.version-panel {
  border-color: rgba(66, 185, 131, 0.4);
}

.version-info {
  display: flex;
  flex-direction: column;
}

.ver-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ver-cell {
  padding: 10px 14px;
  background: #2a2a3a;
  border: 1px solid #2e2e3e;
  border-radius: 6px;
}

.ver-cell-compatible {
  border-color: rgba(66, 185, 131, 0.4);
  background: rgba(66, 185, 131, 0.05);
}

.ver-cell-warning {
  border-color: rgba(243, 156, 18, 0.4);
  background: rgba(243, 156, 18, 0.05);
}

.ver-cell-incompatible {
  border-color: rgba(231, 76, 60, 0.4);
  background: rgba(231, 76, 60, 0.05);
}

.ver-cell-label {
  display: block;
  font-size: 0.72em;
  color: #a0a0a0;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.ver-cell-value {
  font-size: 0.88em;
  font-weight: 600;
  color: #c8c8c8;
}

.ver-highlight {
  font-size: 1.1em;
  font-weight: 700;
}

.ver-formula {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: monospace;
  font-size: 0.95em;
}

.ver-formula-host {
  font-weight: 700;
}

.ver-formula-op {
  color: #a0a0a0;
  font-size: 1.1em;
}

.ver-formula-min {
  color: #e0e0e0;
  font-weight: 600;
}

.ver-formula-result {
  font-weight: 700;
  font-family: system-ui, sans-serif;
  font-size: 0.85em;
}

.ver-compatible { color: #42b983; }
.ver-warning { color: #f39c12; }
.ver-incompatible { color: #e74c3c; }

/* 結果面板 */
.result-compatible { border-color: rgba(66, 185, 131, 0.4); }
.result-warning { border-color: rgba(243, 156, 18, 0.4); }
.result-incompatible { border-color: rgba(231, 76, 60, 0.4); }

.badge-ok { background: #42b983 !important; color: white !important; }
.badge-warn { background: #f39c12 !important; color: white !important; }
.badge-err { background: #e74c3c !important; color: white !important; }

/* 警告橫幅 */
.warn-banner {
  padding: 10px 14px;
  background: rgba(243, 156, 18, 0.1);
  border: 1px solid rgba(243, 156, 18, 0.3);
  border-radius: 6px;
  font-size: 0.82em;
  color: #f39c12;
  margin-bottom: 16px;
  line-height: 1.6;
}

/* 攔截畫面 */
.blocked-content {
  text-align: center;
  padding: 32px 16px;
}

.blocked-icon {
  font-size: 2.5em;
  margin-bottom: 12px;
}

.blocked-title {
  font-size: 1.15em;
  font-weight: 700;
  color: #e74c3c;
  margin-bottom: 10px;
}

.blocked-desc {
  font-size: 0.88em;
  color: #c8c8c8;
  line-height: 1.7;
  margin-bottom: 16px;
}

.blocked-action {
  display: inline-block;
  padding: 10px 20px;
  background: rgba(231, 76, 60, 0.1);
  border: 1px solid rgba(231, 76, 60, 0.3);
  border-radius: 8px;
  font-size: 0.85em;
  font-weight: 600;
  color: #e74c3c;
}
</style>
