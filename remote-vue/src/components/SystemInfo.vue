<script setup lang="ts">
const info = {
  moduleName: 'Remote Vue',
  version: '1.2.0',
  buildDate: '2026-04-29',
  framework: 'Vue 3.5',
  bundler: 'Vite 8.0',
  federation: '@module-federation/vite 1.14.5',
  components: 8,
  sharedDeps: ['vue', 'nanostores', '@nanostores/vue'],
}
</script>

<template>
  <div class="system-info">
    <div class="info-header">
      <div class="info-icon">📦</div>
      <div>
        <div class="info-name">{{ info.moduleName }}</div>
        <div class="info-ver">v{{ info.version }} · {{ info.buildDate }}</div>
      </div>
    </div>

    <div class="info-grid">
      <div class="info-cell">
        <span class="cell-label">Framework</span>
        <span class="cell-value">{{ info.framework }}</span>
      </div>
      <div class="info-cell">
        <span class="cell-label">Bundler</span>
        <span class="cell-value">{{ info.bundler }}</span>
      </div>
      <div class="info-cell">
        <span class="cell-label">Federation</span>
        <span class="cell-value">{{ info.federation }}</span>
      </div>
      <div class="info-cell">
        <span class="cell-label">暴露元件數</span>
        <span class="cell-value highlight">{{ info.components }}</span>
      </div>
    </div>

    <div class="info-deps">
      <span class="deps-label">Shared Dependencies</span>
      <div class="deps-list">
        <span v-for="dep in info.sharedDeps" :key="dep" class="dep-tag">{{ dep }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.system-info {
  font-family: system-ui, sans-serif;
  color: var(--mfe-text, #e0e0e0);
}

.info-header {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
}

.info-icon {
  font-size: 2em;
}

.info-name {
  font-size: 1.15em;
  font-weight: 700;
  color: var(--mfe-text, #e0e0e0);
}

.info-ver {
  font-size: 0.82em;
  color: #a0a0a0;
  font-family: monospace;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 16px;
}

.info-cell {
  padding: 10px 14px;
  background: var(--mfe-input-bg, #2a2a3a);
  border: 1px solid var(--mfe-border, #2e2e3e);
  border-radius: 6px;
}

.cell-label {
  display: block;
  font-size: 0.72em;
  color: #a0a0a0;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.cell-value {
  font-size: 0.88em;
  font-weight: 600;
  color: var(--mfe-text, #c8c8c8);
}

.cell-value.highlight {
  color: #42b983;
  font-size: 1.2em;
}

.info-deps {
  padding-top: 12px;
  border-top: 1px solid var(--mfe-border, #2e2e3e);
}

.deps-label {
  font-size: 0.72em;
  color: #a0a0a0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: block;
  margin-bottom: 8px;
}

.deps-list {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.dep-tag {
  font-size: 0.78em;
  padding: 3px 10px;
  border-radius: 4px;
  background: rgba(66, 185, 131, 0.1);
  color: #42b983;
  font-family: monospace;
}
</style>
