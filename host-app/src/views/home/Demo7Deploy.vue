<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const RemoteAnnouncement = defineAsyncComponent(
  () => import('remoteVue/Announcement')
)
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 7</span>
      <h2>獨立部署演示 <span class="demo-tech">HMR</span></h2>
      <p>Remote 端修改程式碼後，Host 不需要重新打包、不需要重新部署、甚至不需要重新整理頁面 — 內容即時更新</p>
    </div>
  </div>

  <div class="content">
    <section class="panel vue-panel">
      <div class="panel-header">
        <span class="framework-badge vue">Vue 3</span>
        <span class="source">Announcement from remote-vue (port 5001)</span>
      </div>
      <Suspense>
        <template #default>
          <RemoteAnnouncement />
        </template>
        <template #fallback>
          <div class="loading">載入中...</div>
        </template>
      </Suspense>
    </section>

    <section class="panel try-panel">
      <div class="panel-header">
        <span class="framework-badge try-badge">Try It</span>
        <span class="source">現場操作指南</span>
      </div>
      <div class="try-content">
        <h3>試試看：修改 Remote，觀察 Host</h3>
        <div class="try-steps">
          <div class="try-step">
            <span class="try-num">1</span>
            <div class="try-detail">
              <div class="try-action">打開 Remote Vue 的原始碼</div>
              <code>remote-vue/src/components/Announcement.vue</code>
            </div>
          </div>
          <div class="try-step">
            <span class="try-num">2</span>
            <div class="try-detail">
              <div class="try-action">修改公告內容</div>
              <div class="try-example">
                <span class="try-before">「工地安全公告」</span>
                <span class="try-arrow">→</span>
                <span class="try-after">「緊急停工通知」</span>
              </div>
            </div>
          </div>
          <div class="try-step">
            <span class="try-num">3</span>
            <div class="try-detail">
              <div class="try-action">儲存檔案，觀察左邊的卡片</div>
              <div class="try-result">Host 頁面即時更新，不需要任何操作</div>
            </div>
          </div>
        </div>
        <div class="try-why">
          <strong>為什麼可以這樣？</strong>
          Host 在 runtime 從 Remote 的 server 動態載入元件。Remote 更新後透過 HMR 推送變更，Host 的瀏覽器自動替換元件 — 整個過程 Host 端零參與。
        </div>
        <div class="try-production">
          <strong>正式環境也一樣：</strong>
          Remote 部署新版本到 CDN 後，使用者下次訪問 Host 時自動載入最新版本的 Remote 元件，Host 不需要重新打包或重新部署。
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.try-panel {
  border-color: rgba(255, 215, 0, 0.4);
}

.try-badge {
  background: #ffd700 !important;
  color: #1e1e2e !important;
}

.try-content {
  color: #e0e0e0;
}

.try-content h3 {
  font-size: 1.05em;
  margin: 0 0 16px;
  color: #ffd700;
}

.try-steps {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 20px;
}

.try-step {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.try-num {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: rgba(255, 215, 0, 0.15);
  color: #ffd700;
  font-size: 0.8em;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
}

.try-detail {
  flex: 1;
}

.try-action {
  font-size: 0.9em;
  font-weight: 600;
  color: #e0e0e0;
  margin-bottom: 4px;
}

.try-detail code {
  font-size: 0.8em;
  background: rgba(66, 185, 131, 0.1);
  color: #42b983;
  padding: 3px 8px;
  border-radius: 4px;
}

.try-example {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85em;
  margin-top: 4px;
}

.try-before {
  color: #a0a0a0;
  text-decoration: line-through;
}

.try-arrow {
  color: #a0a0a0;
}

.try-after {
  color: #42b983;
  font-weight: 600;
}

.try-result {
  font-size: 0.85em;
  color: #42b983;
  margin-top: 4px;
  font-weight: 600;
}

.try-why {
  font-size: 0.85em;
  color: #c8c8c8;
  line-height: 1.7;
  padding: 14px 16px;
  background: #16171d;
  border-left: 3px solid #ffd700;
  border-radius: 4px;
  margin-bottom: 12px;
}

.try-production {
  font-size: 0.85em;
  color: #c8c8c8;
  line-height: 1.7;
  padding: 14px 16px;
  background: #16171d;
  border-left: 3px solid #42b983;
  border-radius: 4px;
}
</style>
