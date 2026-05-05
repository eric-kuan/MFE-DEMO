# host-app

MFE Demo 的 **Host**（宿主應用），整合 `remote-vue` 與 `remote-svelte`，提供 11 個微前端 Demo 場景與兩個跨框架專案頁。

| | |
|---|---|
| **角色** | Host |
| **Port** | `5003` |
| **框架** | Vue 3.5 + vue-router |
| **依賴 Remote** | `remote-vue` (5001)、`remote-svelte` (5002)、`dynamicRemote` (5004，Demo 10 用) |

---

## 啟動

```bash
pnpm install
pnpm dev      # http://localhost:5003
pnpm build    # vue-tsc + vite build
pnpm preview  # 預覽 production build
```

⚠️ **啟動順序**：Host 啟動時會嘗試載入 `http://localhost:5001/remoteEntry.js` 與 `http://localhost:5002/remoteEntry.js`，請先把兩個 Remote 跑起來。

---

## 路由結構

| Path | View | 說明 |
|------|------|------|
| `/` | `Home.vue` | 架構圖 + 11 個 Demo 區塊 |
| `/memo` | `Memo.vue` | 開發筆記頁面 |
| `/vue/page-a` | `VuePage.vue` | Vue Remote 單頁示範 |
| `/svelte/page-a` | `SveltePage.vue` | Svelte Remote 單頁示範 |
| `/vue/project` | `VueProject.vue` | Vue Remote 專案頁 |
| `/svelte/project` | `SvelteProject.vue` | Svelte Remote 專案頁 |

> 啟用 `scrollRestoration: 'manual'`，由 vue-router 控制捲動行為（從子頁面返回時恢復位置，重新整理時回到頂部）。

---

## 目錄

```
src/
├── App.vue                  # Shell（navbar + router-view）
├── main.ts                  # createApp + router
├── router/index.ts
├── stores/auth.ts           # nanostores：權限與當前角色（Demo 6）
├── components/
│   ├── HelloWorld.vue
│   └── SvelteWrapper.vue    # Svelte mount 函式 → Vue 元件的橋接
├── views/
│   ├── Home.vue
│   ├── Memo.vue
│   ├── VuePage.vue / VueProject.vue
│   ├── SveltePage.vue / SvelteProject.vue
│   └── home/                # 11 個 Demo 區塊
│       ├── ArchOverview.vue
│       ├── Demo1LoadRemote.vue ~ Demo11Api.vue
└── assets/
    └── MFE-DEMO-NOTE.md     # 開發踩坑全記錄
```

---

## Module Federation 設定

[`vite.config.ts`](./vite.config.ts) 重點：

```ts
federation({
  name: 'hostApp',
  remotes: {
    remoteVue:    { entry: 'http://localhost:5001/remoteEntry.js', type: 'module', ... },
    remoteSvelte: { entry: 'http://localhost:5002/remoteEntry.js', type: 'module', ... },
  },
  shared: {
    vue:              { singleton: true, requiredVersion: '^3.5.0' },
    nanostores:       { singleton: true },
    '@nanostores/vue':{ singleton: true },
  },
  dts: {
    consumeTypes: { family: 6 },   // IPv6（Vite 8 dev server 預設）
  },
})
```

```ts
server: {
  port: 5003,
  watch: { ignored: ['**/@mf-types/**'] },  // 避免 DTS 觸發無限重編譯
}
```

### Shared 的關鍵點

- **`vue: { singleton: true }`** — 整個應用只能有一份 Vue 實例，否則 `ref` 互不相認、`provide/inject` 失效。
- **`nanostores: { singleton: true }`** — 所有 Remote 共用同一個 store 實例，狀態才能真正同步。
- **Svelte 不需要 shared** — Svelte 是編譯器，runtime 沒東西好共享。

### TypeScript paths

[`tsconfig.app.json`](./tsconfig.app.json) 中對應 DTS 下載目錄：

```json
{
  "compilerOptions": {
    "paths": {
      "remoteVue/*":    ["./@mf-types/remoteVue/*"],
      "remoteSvelte/*": ["./@mf-types/remoteSvelte/*"]
    }
  }
}
```

IDE 因此可以補完 `import TaskList from 'remoteVue/TaskList'` 等 import。

---

## 載入 Remote 元件的兩種方式

### Vue Remote — `defineAsyncComponent`

```ts
import { defineAsyncComponent } from 'vue'
const TaskList = defineAsyncComponent(() => import('remoteVue/TaskList'))
```

### Svelte Remote — `SvelteWrapper.vue` 橋接

```vue
<script setup lang="ts">
import SvelteWrapper from '@/components/SvelteWrapper.vue'
import { mountTeamMembers } from 'remoteSvelte/TeamMembers'
</script>

<template>
  <SvelteWrapper :mount-fn="mountTeamMembers" :component-props="{ title: '團隊' }" />
</template>
```

`SvelteWrapper.vue` 在 `onMounted` 時呼叫 mount 函式、`onUnmounted` 時 destroy；`componentProps` 變更會觸發重新掛載。

---

## Demo 速查

| # | 主題 | 檔案 |
|---|------|------|
| 1 | 跨框架元件載入 + 主題切換 | `views/home/Demo1LoadRemote.vue` |
| 2 | 跨應用事件通訊（CustomEvent） | `views/home/Demo2CustomEvent.vue` |
| 3 | 跨框架共享狀態（nanostores） | `views/home/Demo3Nanostores.vue` |
| 4 | 錯誤降級 Fallback UI | `views/home/Demo4Fallback.vue` |
| 5 | 路由跳轉（callback） | `views/home/Demo5Route.vue` |
| 6 | 權限控管（props + nanostores） | `views/home/Demo6Auth.vue` |
| 7 | 獨立部署 / HMR 演示 | `views/home/Demo7Deploy.vue` |
| 8 | 表單提交（onSubmit callback） | `views/home/Demo8Form.vue` |
| 9 | 版本相容性檢查 | `views/home/Demo9Version.vue` |
| 10 | 動態載入 Remote（Runtime API） | `views/home/Demo10Dynamic.vue` |
| 11 | Remote 自行呼叫 API | `views/home/Demo11Api.vue` |

---

## 相關文件

- [`MFE-DEMO-NOTE.md`](./src/assets/MFE-DEMO-NOTE.md) — DTS 設定、跨框架整合、踩坑紀錄、TypeScript 版本問題
- [`../README.md`](../README.md) — 整個 monorepo 的總覽
