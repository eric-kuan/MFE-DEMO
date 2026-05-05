<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <div class="shell">
    <nav class="navbar">
      <div class="nav-brand">
        <router-link to="/" class="brand-link">
          <h1>MFE Demo</h1>
          <span class="subtitle">Module Federation + Vite</span>
        </router-link>
      </div>
      <div class="nav-right">
        <div class="nav-tags">
          <span class="tag vue">Host: Vue 3</span>
          <span class="tag vue">Remote A: Vue 3</span>
          <span class="tag svelte">Remote B: Svelte 5</span>
        </div>
        <router-link to="/memo" class="memo-link" :class="{ active: route.name === 'memo' }">
          Memo
        </router-link>
      </div>
    </nav>

    <router-view />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #16171d;
  color: #e0e0e0;
}

.shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 導航列 */
.navbar {
  background: #12121a;
  color: white;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  border-bottom: 1px solid #2e2e3e;
}

.brand-link {
  text-decoration: none;
  color: white;
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.brand-link:hover {
  opacity: 0.9;
}

.nav-brand h1 {
  font-size: 1.4em;
  margin: 0;
}

.subtitle {
  font-size: 0.8em;
  opacity: 0.7;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.nav-tags {
  display: flex;
  gap: 8px;
}

.tag {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.75em;
  font-weight: 600;
}

.tag.vue {
  background: rgba(66, 185, 131, 0.2);
  color: #42b983;
}

.tag.svelte {
  background: rgba(156, 39, 176, 0.2);
  color: #ce93d8;
}

.memo-link {
  padding: 6px 16px;
  border-radius: 8px;
  font-size: 0.85em;
  font-weight: 600;
  text-decoration: none;
  color: #e0e0e0;
  background: #2a2a3a;
  border: 1px solid #3a3a4a;
  transition: all 0.2s;
}

.memo-link:hover {
  background: #3a3a4a;
  border-color: #ffd700;
  color: #ffd700;
}

.memo-link.active {
  background: rgba(255, 215, 0, 0.15);
  border-color: #ffd700;
  color: #ffd700;
}

/* 主內容 */
.content {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  padding: 24px;
}

/* 架構總覽 */
.arch-section {
  padding: 24px;
}

.arch-host {
  border: 2px solid rgba(255, 215, 0, 0.4);
  border-radius: 16px;
  padding: 24px;
  background: #1e1e2e;
}

.arch-host-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #2e2e3e;
}

.arch-tag {
  font-size: 0.65em;
  font-weight: 800;
  letter-spacing: 1.5px;
  padding: 3px 10px;
  border-radius: 4px;
}

.runtime-tag {
  background: #42b983;
  color: white;
}

.host-tag {
  background: #ffd700;
  color: #1e1e2e;
}

.remote-tag {
  background: #3a3a4a;
  color: #e0e0e0;
}

.arch-name {
  font-size: 1.1em;
  font-weight: 700;
  color: #e0e0e0;
}

.arch-port {
  font-size: 0.8em;
  color: #a0a0a0;
  font-family: monospace;
}

.arch-status {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-left: auto;
}

.arch-status.online {
  background: #42b983;
  box-shadow: 0 0 6px rgba(66, 185, 131, 0.6);
}

.arch-remotes {
  display: flex;
  gap: 16px;
  align-items: stretch;
  margin-bottom: 20px;
}

.arch-remote {
  flex: 1;
  border: 2px solid #3a3a4a;
  border-radius: 12px;
  padding: 16px;
  background: #16171d;
}

.vue-remote {
  border-color: rgba(66, 185, 131, 0.4);
}

.svelte-remote {
  border-color: rgba(156, 39, 176, 0.4);
}

.arch-remote-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.arch-exposes {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.arch-expose-title {
  font-size: 0.7em;
  color: #a0a0a0;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 700;
  width: 100%;
  margin-bottom: 2px;
}

.arch-module {
  font-size: 0.75em;
  padding: 3px 10px;
  border-radius: 4px;
  background: #2a2a3a;
  color: #c8c8c8;
  font-family: monospace;
}

.store-module {
  background: rgba(255, 215, 0, 0.1);
  color: #ffd700;
  border: 1px solid rgba(255, 215, 0, 0.3);
}

.arch-connectors {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-shrink: 0;
  padding: 0 4px;
}

.arch-connector-line {
  width: 2px;
  flex: 1;
  min-height: 16px;
  background: linear-gradient(180deg, rgba(66, 185, 131, 0.4), rgba(156, 39, 176, 0.4));
}

.arch-shared-box {
  padding: 8px 14px;
  border: 1px dashed #3a3a4a;
  border-radius: 8px;
  text-align: center;
  background: rgba(255, 255, 255, 0.02);
}

.arch-shared-title {
  font-size: 0.6em;
  color: #a0a0a0;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 700;
  margin-bottom: 6px;
}

.arch-shared-dep {
  font-size: 0.72em;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(66, 185, 131, 0.1);
  color: #42b983;
  font-family: monospace;
  margin: 0 2px;
}

/* 依賴警告 */
.arch-dependency {
  margin-top: 12px;
  padding: 8px 12px;
  background: rgba(231, 76, 60, 0.08);
  border: 1px dashed rgba(231, 76, 60, 0.3);
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.arch-dep-icon {
  color: #e74c3c;
  font-size: 0.9em;
}

.arch-dep-text {
  font-size: 0.75em;
  color: #e74c3c;
  opacity: 0.9;
}

/* Runtime 通訊 */
.arch-comm-section {
  padding-top: 16px;
  border-top: 1px solid #2e2e3e;
}

.arch-comm-group-title {
  font-size: 0.72em;
  font-weight: 700;
  color: #a0a0a0;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 10px;
}

.arch-comm {
  display: flex;
  gap: 24px;
}

.arch-comm-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.arch-comm-arrow {
  font-size: 1.1em;
  color: #a0a0a0;
}

.arch-comm-label {
  font-size: 0.82em;
  font-weight: 700;
  color: #e0e0e0;
}

.arch-comm-desc {
  font-size: 0.75em;
  color: #a0a0a0;
  font-family: monospace;
}

/* DTS 型別同步（獨立區塊） */
.arch-dts-section {
  margin-top: 16px;
  padding: 20px 24px;
  border: 2px dashed #3a3a4a;
  border-radius: 12px;
  background: rgba(52, 152, 219, 0.03);
}

.arch-dts-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.dts-tag {
  background: #3498db;
  color: white;
}

.arch-dts-title {
  font-size: 1em;
  font-weight: 700;
  color: #e0e0e0;
}

.arch-dts-flows {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.arch-dts-full {
  font-weight: 400;
  opacity: 0.7;
  font-size: 0.9em;
}

.arch-dts-flow {
  display: flex;
  align-items: center;
  gap: 8px;
}

.arch-dts-node {
  padding: 6px 12px;
  border-radius: 6px;
  text-align: center;
}

.arch-dts-label {
  font-size: 0.78em;
  font-weight: 700;
  display: block;
  color: #e0e0e0;
}

.arch-dts-action {
  font-size: 0.65em;
  color: #a0a0a0;
  font-family: monospace;
}

.remote-a-node {
  background: rgba(66, 185, 131, 0.1);
  border: 1px solid rgba(66, 185, 131, 0.3);
}

.remote-b-node {
  background: rgba(156, 39, 176, 0.1);
  border: 1px solid rgba(156, 39, 176, 0.3);
}

.zip-node {
  background: rgba(255, 215, 0, 0.08);
  border: 1px dashed rgba(255, 215, 0, 0.3);
}

.zip-node .arch-dts-label {
  font-size: 0.7em;
  color: #ffd700;
  font-family: monospace;
}

.host-node {
  background: rgba(255, 215, 0, 0.1);
  border: 1px solid rgba(255, 215, 0, 0.3);
}

.arch-dts-arrow {
  color: #a0a0a0;
  font-size: 0.9em;
  flex-shrink: 0;
}

.arch-dts-result {
  font-size: 0.75em;
  color: #42b983;
  padding: 6px 0;
  margin-top: 4px;
}

@media (max-width: 768px) {
  .arch-comm {
    flex-direction: column;
    gap: 8px;
  }

  .arch-dts-flow {
    flex-wrap: wrap;
    gap: 4px;
  }
}

@media (max-width: 768px) {
  .arch-remotes {
    flex-direction: column;
  }

  .arch-connectors {
    flex-direction: row;
  }

  .arch-connector-line {
    width: auto;
    height: 2px;
    min-height: unset;
    flex: 1;
  }

  .arch-comm {
    flex-direction: column;
    gap: 12px;
  }
}

/* Demo 區段標題 */
.demo-section {
  padding: 24px 24px 0;
  margin-top: 40px;
  border-top: 2px solid #3a3a4a;
  padding-top: 40px;
}

.demo-section:first-child {
  border-top: none;
  margin-top: 0;
  padding-top: 24px;
}

.demo-title {
  max-width: 100%;
}

.demo-number {
  display: inline-block;
  font-size: 0.7em;
  font-weight: 800;
  letter-spacing: 1.5px;
  padding: 3px 10px;
  border-radius: 4px;
  background: rgba(255, 215, 0, 0.15);
  color: #ffd700;
  margin-bottom: 8px;
}

.demo-title h2 {
  font-size: 1.3em;
  font-weight: 700;
  color: #e0e0e0;
  margin: 6px 0 8px;
}

.demo-tech {
  font-size: 0.65em;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(66, 185, 131, 0.15);
  color: #42b983;
  vertical-align: middle;
  margin-left: 6px;
}

.demo-title p {
  font-size: 0.88em;
  color: #999;
  line-height: 1.5;
}

.panel {
  background: #1e1e2e;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  border: 2px solid #3a3a4a;
}

.vue-panel {
  border-color: rgba(66, 185, 131, 0.4);
}

.svelte-panel {
  border-color: rgba(156, 39, 176, 0.4);
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #2e2e3e;
}

.framework-badge {
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 0.8em;
  font-weight: 700;
}

.framework-badge.vue {
  background: #42b983;
  color: white;
}

.framework-badge.svelte {
  background: #9c27b0;
  color: white;
}

.source {
  font-size: 0.75em;
  color: #999;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
}

/* 統計區 */
.stats-bar {
  background: #12121a;
  color: white;
  padding: 20px 24px;
}

.stats-bar h3 {
  margin-bottom: 12px;
  font-size: 1em;
}

.stats {
  display: flex;
  gap: 40px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-label {
  font-size: 0.9em;
  opacity: 0.8;
}

.stat-value {
  font-size: 1.5em;
  font-weight: 700;
}

.vue-color {
  color: #42b983;
}

.svelte-color {
  color: #ce93d8;
}

.stats-source {
  font-size: 0.7em;
  opacity: 0.5;
  font-weight: 400;
  margin-left: 8px;
}

.nano-color {
  color: #ffd700;
}

/* Demo 3 統計 */
.demo3-stats-panel {
  border-color: rgba(255, 215, 0, 0.4);
}

.nano-badge {
  background: #ffd700 !important;
  color: #1e1e2e !important;
}

.stats-inline {
  padding: 8px 0;
}

.host-ctrl-btn {
  width: 28px;
  height: 28px;
  border: 1px solid #ffd700;
  border-radius: 6px;
  background: rgba(255, 215, 0, 0.1);
  color: #ffd700;
  font-size: 16px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.host-ctrl-btn:hover {
  background: rgba(255, 215, 0, 0.25);
}

.stat-hint {
  font-size: 0.7em;
  color: #a0a0a0;
  margin-left: 4px;
}

.stat-divider {
  width: 1px;
  background: rgba(255, 255, 255, 0.1);
  align-self: stretch;
}

/* Demo 2 */
.demo2-panel {
  border-color: rgba(255, 215, 0, 0.4);
}

/* Fallback UI */
.fallback-panel {
  border-color: rgba(231, 76, 60, 0.4);
}

.fallback-badge {
  background: #e74c3c !important;
  color: white !important;
}

.fallback-demo {
  display: flex;
  justify-content: center;
  padding: 12px 0;
}

.fallback-box {
  text-align: center;
  padding: 32px 24px;
  border: 2px dashed #3a3a4a;
  border-radius: 12px;
  width: 100%;
  background: rgba(231, 76, 60, 0.04);
}

.fallback-icon {
  font-size: 2.5em;
  margin-bottom: 12px;
}

.fallback-title {
  font-size: 1.1em;
  font-weight: 700;
  color: #e74c3c;
  margin-bottom: 8px;
}

.fallback-desc {
  font-size: 0.85em;
  color: #999;
  line-height: 1.6;
  margin-bottom: 16px;
}

.fallback-retry {
  padding: 8px 20px;
  background: #2a2a3a;
  color: #e0e0e0;
  border: 1px solid #3a3a4a;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85em;
  transition: all 0.2s;
}

.fallback-retry:hover {
  background: #3a3a4a;
  border-color: #e74c3c;
  color: #e74c3c;
}

.status-cards {
  padding: 0 24px 24px;
}

.status-cards-inner {
  display: flex;
  gap: 16px;
  justify-content: center;
}

@media (max-width: 768px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
