<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import { useStore } from '@nanostores/vue'
import { useRouter } from 'vue-router'
import SvelteWrapper from '../../components/SvelteWrapper.vue'
import { $permissions, $currentRole, switchRole as switchAuthRole } from '../../stores/auth'

const router = useRouter()

const RemoteProjectCard = defineAsyncComponent(
  () => import('remoteVue/ProjectCard')
)

const mountProjectCard = ref<any>(null)

async function loadSvelteProjectCard() {
  try {
    const mod = await import('remoteSvelte/ProjectCard')
    mountProjectCard.value = mod.mountProjectCard
  } catch (e) {
    console.error('Failed to load ProjectCard:', e)
  }
}

loadSvelteProjectCard()

const roles = [
  { label: '管理員', value: '管理員' },
  { label: '審核員', value: '審核員' },
  { label: '一般使用者', value: '一般使用者' },
]

const currentRole = useStore($currentRole)
const currentPermissions = useStore($permissions)

function handleNavigate(req: { path: string }) {
  router.push(req.path)
}
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 6</span>
      <h2>權限控管 <span class="demo-tech">props</span> <span class="demo-tech nano-tech">nanostores</span></h2>
      <p>Host 集中管理認證與權限，透過 props 傳入 Remote 元件。Remote 不知道「目前是什麼角色」，只根據收到的 permissions 陣列決定顯示哪些功能。權限狀態透過 nanostores 共享，跨頁面導航後仍保持一致</p>
      <div class="demo6-flow">
        <div class="flow-step">
          <span class="flow-num">1</span>
          <span class="flow-text">Host 切換角色 → nanostores 更新 permissions</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">2</span>
          <span class="flow-text">permissions 透過 props 傳入 Remote</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">3</span>
          <span class="flow-text">Remote 根據權限即時顯示/隱藏按鈕</span>
        </div>
        <div class="flow-arrow">→</div>
        <div class="flow-step">
          <span class="flow-num">4</span>
          <span class="flow-text">跳轉頁面後，nanostores 保持狀態 → 權限一致</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 角色切換器 -->
  <div class="role-switcher-section">
    <div class="role-switcher">
      <span class="role-label">切換角色：</span>
      <button
        v-for="role in roles"
        :key="role.value"
        class="role-btn"
        :class="{ active: currentRole === role.value }"
        @click="switchAuthRole(role.value)"
      >
        {{ role.label }}
      </button>
    </div>
    <div class="perm-display">
      <span class="perm-label">目前權限：</span>
      <span v-if="currentPermissions.length === 0" class="perm-none">無</span>
      <span v-for="perm in currentPermissions" :key="perm" class="perm-tag">{{ perm }}</span>
    </div>
  </div>

  <div class="content">
    <div class="panel-with-props">
      <div class="props-display">
        <div class="props-title">Host 傳入的 Props → Vue Remote</div>
        <div class="props-code">
          <div class="prop-line">
            <span class="prop-name">:permissions</span>
            <span class="prop-eq">=</span>
            <span class="prop-value">[{{ currentPermissions.map(p => `"${p}"`).join(', ') || '' }}]</span>
          </div>
          <div class="prop-line">
            <span class="prop-name">:on-navigate</span>
            <span class="prop-eq">=</span>
            <span class="prop-value">callback</span>
            <span class="prop-hint">← Remote 呼叫時傳回 { path: "/vue/project" }，Host 執行 router.push()</span>
          </div>
        </div>
      </div>
      <section class="panel vue-panel">
        <div class="panel-header">
          <span class="framework-badge vue">Vue 3</span>
          <span class="source">ProjectCard from remote-vue</span>
        </div>
        <Suspense>
          <template #default>
            <RemoteProjectCard
              :permissions="[...currentPermissions]"
              :on-navigate="handleNavigate"
            />
          </template>
          <template #fallback>
            <div class="loading">載入中...</div>
          </template>
        </Suspense>
      </section>
    </div>

    <div class="panel-with-props">
      <div class="props-display">
        <div class="props-title">Host 傳入的 Props → Svelte Remote</div>
        <div class="props-code">
          <div class="prop-line">
            <span class="prop-name">permissions</span>
            <span class="prop-eq">=</span>
            <span class="prop-value">[{{ currentPermissions.map(p => `"${p}"`).join(', ') || '' }}]</span>
          </div>
          <div class="prop-line">
            <span class="prop-name">onNavigate</span>
            <span class="prop-eq">=</span>
            <span class="prop-value">callback</span>
            <span class="prop-hint">← Remote 呼叫時傳回 { path: "/svelte/project" }，Host 執行 router.push()</span>
          </div>
        </div>
      </div>
      <section class="panel svelte-panel">
        <div class="panel-header">
          <span class="framework-badge svelte">Svelte 5</span>
          <span class="source">ProjectCard from remote-svelte</span>
        </div>
        <SvelteWrapper
          v-if="mountProjectCard"
          :mount-fn="mountProjectCard"
          :component-props="{
            permissions: currentPermissions,
            onNavigate: handleNavigate,
          }"
        />
        <div v-else class="loading">載入中...</div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.panel-with-props {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.props-display {
  margin-bottom: 16px;
  padding: 14px 16px;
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
  font-size: 0.82em;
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

.nano-tech {
  background: rgba(255, 215, 0, 0.15) !important;
  color: #ffd700 !important;
}

.demo6-flow {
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

.role-switcher-section {
  padding: 0 24px;
  margin-bottom: 8px;
}

.role-switcher {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.role-label {
  font-size: 0.88em;
  color: #a0a0a0;
  margin-right: 4px;
}

.role-btn {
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

.role-btn:hover {
  border-color: #ffd700;
  color: #ffd700;
}

.role-btn.active {
  background: rgba(255, 215, 0, 0.15);
  border-color: #ffd700;
  color: #ffd700;
}

.perm-display {
  display: flex;
  align-items: center;
  gap: 6px;
}

.perm-label {
  font-size: 0.82em;
  color: #a0a0a0;
}

.perm-tag {
  font-size: 0.75em;
  padding: 2px 10px;
  border-radius: 4px;
  background: rgba(66, 185, 131, 0.15);
  color: #42b983;
  font-family: monospace;
  font-weight: 600;
}

.perm-none {
  font-size: 0.82em;
  color: #e74c3c;
}
</style>
