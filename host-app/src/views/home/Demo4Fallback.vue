<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'

const RemoteTaskList = defineAsyncComponent(
  () => import('remoteVue/TaskList')
)

const simulateOffline = ref(false)
</script>

<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Demo 4</span>
      <h2>錯誤降級 <span class="demo-tech">Fallback UI</span></h2>
      <p>Remote 載入失敗或離線時，Host 不會崩潰，而是顯示優雅的 Fallback UI。一個 Remote 的失敗不影響其他 Remote</p>
    </div>
  </div>
  <div class="content">
    <section class="panel fallback-panel">
      <div class="panel-header">
        <span class="framework-badge fallback-badge">模擬離線</span>
        <span class="source">Remote 不存在或 server 離線</span>
      </div>
      <div class="fallback-demo">
        <div class="fallback-box">
          <div class="fallback-icon">⚠️</div>
          <div class="fallback-title">遠端元件無法載入</div>
          <div class="fallback-desc">Remote Server 離線或元件不存在，但 Host 的其他功能完全不受影響</div>
          <button class="fallback-retry" @click="simulateOffline = !simulateOffline">
            {{ simulateOffline ? '已重試' : '模擬重試' }}
          </button>
        </div>
      </div>
    </section>

    <section class="panel fallback-panel">
      <div class="panel-header">
        <span class="framework-badge fallback-badge">對照組</span>
        <span class="source">正常運作的 Remote（不受影響）</span>
      </div>
      <Suspense>
        <template #default>
          <RemoteTaskList />
        </template>
        <template #fallback>
          <div class="loading">載入中...</div>
        </template>
      </Suspense>
    </section>
  </div>
</template>
