<script setup lang="ts">
import { ref } from 'vue'

const currentTime = ref(new Date().toLocaleTimeString('zh-TW'))

setInterval(() => {
  currentTime.value = new Date().toLocaleTimeString('zh-TW')
}, 1000)
</script>

<template>
  <div class="dynamic-widget">
    <div class="widget-header">
      <span class="widget-badge">dynamicRemote</span>
      <span class="widget-port">port 5004</span>
    </div>
    <div class="widget-body">
      <div class="widget-icon">🚀</div>
      <h3>我是動態載入的元件</h3>
      <p class="widget-desc">
        這個元件來自一個 Host config 裡<strong>不存在</strong>的 Remote。
        它是透過 Module Federation Runtime API 在使用者操作時才動態註冊並載入的。
      </p>
      <div class="widget-time">
        <span class="time-label">即時時鐘（證明我是活的）</span>
        <span class="time-value">{{ currentTime }}</span>
      </div>
      <div class="widget-meta">
        <div class="meta-item">
          <span class="meta-label">Federation Name</span>
          <span class="meta-value">dynamicRemote</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Entry URL</span>
          <span class="meta-value">localhost:5004/remoteEntry.js</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">載入方式</span>
          <span class="meta-value">registerRemotes() + loadRemote()</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dynamic-widget {
  font-family: system-ui, sans-serif;
  color: var(--mfe-text, #e0e0e0);
}

.widget-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.widget-badge {
  font-size: 0.72em;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 4px;
  background: rgba(52, 152, 219, 0.15);
  color: #5dade2;
  font-family: monospace;
}

.widget-port {
  font-size: 0.8em;
  color: #a0a0a0;
  font-family: monospace;
}

.widget-body {
  text-align: center;
}

.widget-icon {
  font-size: 2.5em;
  margin-bottom: 10px;
}

h3 {
  font-size: 1.1em;
  font-weight: 700;
  color: #5dade2;
  margin: 0 0 10px;
}

.widget-desc {
  font-size: 0.88em;
  color: #c8c8c8;
  line-height: 1.7;
  margin-bottom: 20px;
}

.widget-time {
  padding: 14px;
  background: rgba(52, 152, 219, 0.08);
  border: 1px solid rgba(52, 152, 219, 0.2);
  border-radius: 8px;
  margin-bottom: 16px;
}

.time-label {
  display: block;
  font-size: 0.75em;
  color: #a0a0a0;
  margin-bottom: 6px;
}

.time-value {
  font-size: 1.8em;
  font-weight: 700;
  color: #5dade2;
  font-family: monospace;
}

.widget-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
}

.meta-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: var(--mfe-input-bg, #2a2a3a);
  border-radius: 6px;
  font-size: 0.82em;
}

.meta-label {
  color: #a0a0a0;
}

.meta-value {
  color: #c8c8c8;
  font-family: monospace;
  font-weight: 600;
}
</style>
