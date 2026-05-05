<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useStore } from '@nanostores/vue'
import { useRouter } from 'vue-router'
import { $permissions, $currentRole } from '../stores/auth'

const router = useRouter()
const permissions = useStore($permissions)
const currentRole = useStore($currentRole)

const RemoteProjectCard = defineAsyncComponent(
  () => import('remoteVue/ProjectCard')
)

function handleNavigate(req: { path: string }) {
  router.push(req.path)
}
</script>

<template>
  <div class="project-page">
    <div class="page-header">
      <button class="back-btn" @click="router.back()">← 返回首頁</button>
      <div>
        <span class="page-tag vue-page-tag">Vue 3 Remote</span>
        <span class="page-role">目前角色：{{ currentRole }}</span>
        <h1>工程專案明細</h1>
        <p>此頁面由 Host 的 router 管理，內容來自 Remote Vue 的 ProjectCard 元件，權限由 Host 傳入</p>
      </div>
    </div>
    <div class="page-content">
      <Suspense>
        <template #default>
          <RemoteProjectCard
            :permissions="permissions"
          />
        </template>
        <template #fallback>
          <div class="loading">載入中...</div>
        </template>
      </Suspense>
    </div>
  </div>
</template>

<style scoped>
.project-page {
  max-width: 700px;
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
  border-color: #42b983;
  color: #42b983;
}

.vue-page-tag {
  display: inline-block;
  font-size: 0.7em;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 4px;
  background: #42b983;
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

.page-content {
  background: #1e1e2e;
  border: 2px solid rgba(66, 185, 131, 0.4);
  border-radius: 12px;
  padding: 24px;
}
</style>
