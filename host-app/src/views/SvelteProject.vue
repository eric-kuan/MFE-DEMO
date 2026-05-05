<script setup lang="ts">
import { ref } from 'vue'
import { useStore } from '@nanostores/vue'
import { useRouter } from 'vue-router'
import SvelteWrapper from '../components/SvelteWrapper.vue'
import { $permissions, $currentRole, switchRole as switchAuthRole } from '../stores/auth'

const router = useRouter()
const permissions = useStore($permissions)
const currentRole = useStore($currentRole)

const mountProjectItems = ref<any>(null)

async function loadSvelteProjectItems() {
  try {
    const mod = await import('remoteSvelte/ProjectItems')
    mountProjectItems.value = mod.mountProjectItems
  } catch (e) {
    console.error('Failed to load ProjectItems:', e)
  }
}

loadSvelteProjectItems()

const roles = [
  { label: '管理員', value: '管理員' },
  { label: '審核員', value: '審核員' },
  { label: '一般使用者', value: '一般使用者' },
]
</script>

<template>
  <div class="project-page">
    <div class="page-header">
      <button class="back-btn" @click="router.back()">← 返回首頁</button>
      <div>
        <span class="page-tag svelte-page-tag">Svelte 5 Remote</span>
        <span class="page-role">目前角色：{{ currentRole }}</span>
        <h1>工程項目清單</h1>
        <p>此頁面由 Host 的 router 管理，內容來自 Remote Svelte 的元件，權限由 Host 傳入 — 切換角色可看到不同的欄位和操作</p>
      </div>
    </div>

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

    <div class="page-content">
      <SvelteWrapper
        v-if="mountProjectItems"
        :mount-fn="mountProjectItems"
        :component-props="{
          permissions: permissions,
        }"
      />
      <div v-else class="loading">載入中...</div>
    </div>
  </div>
</template>

<style scoped>
.project-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 24px;
}

.page-header {
  margin-bottom: 24px;
}

.back-btn {
  background: none;
  border: 1px solid #3a3a4a;
  color: #c8c8c8;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85em;
  margin-bottom: 16px;
  transition: all 0.2s;
}

.back-btn:hover {
  border-color: #9c27b0;
  color: #ce93d8;
}

.svelte-page-tag {
  display: inline-block;
  font-size: 0.7em;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 4px;
  background: #9c27b0;
  color: white;
  margin-bottom: 8px;
}

.page-role {
  display: inline-block;
  font-size: 0.7em;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 4px;
  background: rgba(255, 215, 0, 0.15);
  color: #ffd700;
  margin-left: 8px;
}

.page-header h1 {
  font-size: 1.6em;
  color: #e0e0e0;
  margin: 6px 0 8px;
}

.page-header p {
  font-size: 0.88em;
  color: #a0a0a0;
}

.role-switcher {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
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

.page-content {
  background: #1e1e2e;
  border: 2px solid rgba(156, 39, 176, 0.4);
  border-radius: 12px;
  padding: 24px;
}
</style>
