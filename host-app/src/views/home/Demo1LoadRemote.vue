<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import SvelteWrapper from '../../components/SvelteWrapper.vue'

const RemoteTaskList = defineAsyncComponent(
  () => import('remoteVue/TaskList')
)

const mountTeamMembers = ref<any>(null)

async function loadSvelteRemote() {
  try {
    const mod = await import('remoteSvelte/TeamMembers')
    mountTeamMembers.value = mod.mountTeamMembers
  } catch (e) {
    console.error('Failed to load TeamMembers:', e)
  }
}

loadSvelteRemote()

const currentTheme = ref<'dark' | 'light'>('dark')

function toggleTheme() {
  currentTheme.value = currentTheme.value === 'dark' ? 'light' : 'dark'
}
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 1</span>
      <h2>跨框架元件載入 + 主題切換 <span class="demo-tech">CSS Variables</span></h2>
      <p>Host 透過 CSS Variables 控制主題，Remote 元件跟著切換。獨立運行時（5001、5002）Remote 使用自己的預設主題</p>
    </div>
  </div>

  <div class="theme-switcher-section">
    <div class="theme-switcher">
      <span class="theme-label">Host 主題：</span>
      <button class="theme-btn" :class="{ active: currentTheme === 'dark' }" @click="currentTheme = 'dark'">深色</button>
      <button class="theme-btn" :class="{ active: currentTheme === 'light' }" @click="currentTheme = 'light'">淺色</button>
    </div>
    <span class="theme-hint">Remote 元件會跟著 Host 的主題變化 — 獨立運行時則使用自己的預設值</span>
  </div>

  <div class="content">
    <section class="panel vue-panel" :class="'theme-' + currentTheme">
      <div class="panel-header">
        <span class="framework-badge vue">Vue 3</span>
        <span class="source">from remote-vue (port 5001)</span>
      </div>
      <div class="themed-wrapper" :class="'theme-' + currentTheme">
        <Suspense>
          <template #default>
            <RemoteTaskList />
          </template>
          <template #fallback>
            <div class="loading">載入 Remote Vue 元件中...</div>
          </template>
        </Suspense>
      </div>
    </section>

    <section class="panel svelte-panel" :class="'theme-' + currentTheme">
      <div class="panel-header">
        <span class="framework-badge svelte">Svelte 5</span>
        <span class="source">from remote-svelte (port 5002)</span>
      </div>
      <div class="themed-wrapper" :class="'theme-' + currentTheme">
        <SvelteWrapper
          v-if="mountTeamMembers"
          :mount-fn="mountTeamMembers"
        />
        <div v-else class="loading">載入 Remote Svelte 元件中...</div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.theme-switcher-section {
  padding: 0 24px;
  margin-bottom: 8px;
}

.theme-switcher {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.theme-label {
  font-size: 0.88em;
  color: #a0a0a0;
}

.theme-btn {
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

.theme-btn:hover {
  border-color: #ffd700;
  color: #ffd700;
}

.theme-btn.active {
  background: rgba(255, 215, 0, 0.15);
  border-color: #ffd700;
  color: #ffd700;
}

.theme-hint {
  font-size: 0.78em;
  color: #a0a0a0;
}

/* 主題 CSS Variables */
.themed-wrapper {
  --mfe-bg: #16171d;
  --mfe-card-bg: #1e1e2e;
  --mfe-text: #e0e0e0;
  --mfe-text-secondary: #a0a0a0;
  --mfe-border: #2e2e3e;
  --mfe-input-bg: #2a2a3a;
  --mfe-input-border: #3a3a4a;
}

.themed-wrapper.theme-light {
  --mfe-bg: #f5f7fa;
  --mfe-card-bg: #ffffff;
  --mfe-text: #2c3e50;
  --mfe-text-secondary: #666;
  --mfe-border: #e0e0e0;
  --mfe-input-bg: #ffffff;
  --mfe-input-border: #d0d0d0;
  color-scheme: light;
}

.theme-light {
  transition: all 0.3s;
}

.theme-light.panel {
  background: #ffffff;
  border-color: rgba(66, 185, 131, 0.3);
}

.theme-light.svelte-panel {
  border-color: rgba(156, 39, 176, 0.3);
}
</style>
