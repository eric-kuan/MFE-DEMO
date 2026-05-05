<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="remote-page">
    <div class="page-header">
      <button class="back-btn" @click="router.back()">← 返回首頁</button>
      <div>
        <span class="page-tag svelte-tag">Svelte 5 Remote</span>
        <h1>材料清單</h1>
        <p>這個頁面由 Host 的 router 管理路由（/svelte/page-a），頁面內容可載入 Remote Svelte 的元件</p>
      </div>
    </div>
    <div class="page-content">
      <div class="page-demo-box">
        <div class="page-demo-icon">✅</div>
        <div class="page-demo-title">路由跳轉成功</div>
        <div class="page-demo-desc">
          <p>你剛才的操作流程：</p>
          <ol>
            <li>Remote 元件內的按鈕被點擊</li>
            <li>Remote 呼叫 <code>onNavigate({ path: '/svelte/page-a' })</code></li>
            <li>Host 收到 callback，執行 <code>router.push('/svelte/page-a')</code></li>
            <li>Host 的 router 渲染了這個頁面</li>
          </ol>
          <p>Remote 全程沒有直接操作瀏覽器的 URL，路由控制權完全在 Host 手上。</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.remote-page {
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
  border-color: #9c27b0;
  color: #ce93d8;
}

.svelte-tag {
  display: inline-block;
  font-size: 0.7em;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 4px;
  background: #9c27b0;
  color: white;
  margin-bottom: 8px;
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
  border: 2px solid rgba(156, 39, 176, 0.4);
  border-radius: 12px;
  padding: 24px;
}

.page-demo-box {
  text-align: center;
  padding: 24px;
}

.page-demo-icon {
  font-size: 2.5em;
  margin-bottom: 12px;
}

.page-demo-title {
  font-size: 1.2em;
  font-weight: 700;
  color: #9c27b0;
  margin-bottom: 16px;
}

.page-demo-desc {
  text-align: left;
  font-size: 0.88em;
  color: #c8c8c8;
  line-height: 1.7;
}

.page-demo-desc ol {
  margin: 10px 0;
  padding-left: 20px;
}

.page-demo-desc li {
  margin-bottom: 6px;
}

.page-demo-desc code {
  font-size: 0.9em;
  background: rgba(156, 39, 176, 0.1);
  color: #ce93d8;
  padding: 1px 6px;
  border-radius: 3px;
}

.page-demo-desc p {
  margin-bottom: 8px;
}
</style>
