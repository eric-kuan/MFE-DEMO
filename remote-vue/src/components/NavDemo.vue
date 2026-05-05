<script setup lang="ts">
export interface NavDemoProps {
  currentPath?: string
  onNavigate?: (req: { path: string }) => void
}

const props = withDefaults(defineProps<NavDemoProps>(), {
  currentPath: '/',
})

const pages = [
  { path: '/vue/page-a', label: '工程日誌', desc: 'Vue Remote 提供的頁面' },
  { path: '/svelte/page-a', label: '材料清單', desc: 'Svelte Remote 提供的頁面' },
  { path: '/memo', label: '開發筆記', desc: 'Host 本地的頁面' },
]
</script>

<template>
  <div class="nav-demo">
    <h3>頁面導航</h3>
    <p class="nav-hint">以下按鈕由 Remote 元件渲染，但點擊後由 Host 的 router 處理跳轉</p>
    <div class="nav-list">
      <button
        v-for="page in pages"
        :key="page.path"
        class="nav-item"
        :class="{ current: props.currentPath === page.path }"
        @click="props.onNavigate?.({ path: page.path })"
      >
        <span class="nav-item-label">{{ page.label }}</span>
        <span class="nav-item-desc">{{ page.desc }}</span>
        <span class="nav-item-path">{{ page.path }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.nav-demo {
  font-family: system-ui, sans-serif;
  color: #e0e0e0;
}

h3 {
  margin: 0 0 6px;
  color: #e0e0e0;
  font-size: 1.05em;
}

.nav-hint {
  font-size: 0.82em;
  color: #a0a0a0;
  margin-bottom: 16px;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #16171d;
  border: 1px solid #2e2e3e;
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
  color: #e0e0e0;
}

.nav-item:hover {
  border-color: #42b983;
  background: rgba(66, 185, 131, 0.05);
}

.nav-item.current {
  border-color: #ffd700;
  background: rgba(255, 215, 0, 0.05);
}

.nav-item-label {
  font-weight: 700;
  font-size: 0.95em;
  min-width: 80px;
}

.nav-item-desc {
  flex: 1;
  font-size: 0.82em;
  color: #a0a0a0;
}

.nav-item-path {
  font-size: 0.75em;
  font-family: monospace;
  color: #42b983;
  background: rgba(66, 185, 131, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
}
</style>
