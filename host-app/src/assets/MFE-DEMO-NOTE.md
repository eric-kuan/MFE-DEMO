# MFE Demo 開發筆記

**最後更新時間**：2026-04-29 00:24:21
**文件目的**：記錄 Module Federation + Vite 微前端架構 DEMO 的開發經驗、踩坑紀錄與注意事項

---

## 1. 技術選型

### 1.1 為什麼選 `@module-federation/vite` 而不是 `@originjs/vite-plugin-federation`

| | `@originjs/vite-plugin-federation` | `@module-federation/vite` |
|---|---|---|
| 維護方 | Origin.js 社群 | Module Federation 官方團隊 |
| 最新版本 | 1.4.1（2025-02） | 1.14.5（2026-04） |
| Open Issues | 233 個 | 3 個 |
| Vite 相容性 | 鎖定 Vite 4，Vite 5+ 未明確支援 | 支援 Vite 5 / 6 / 7 / 8 |
| Svelte 支援 | 基本支援，無官方範例 | 有官方範例 |
| Dev 模式 | Remote 不支援 dev mode，必須先 build | 支援 live reload |
| MF 版本 | 1.0 | 2.0（Runtime Plugin、Manifest） |

**結論**：`@module-federation/vite` 在維護活躍度、Vite 相容性、跨框架支援上都明顯優於 originjs。

### 1.2 架構概覽

```
Host App (Vue 3, port 5003)
├── Remote Vue  (Vue 3, port 5001) — 任務清單、StatusCard、NanoCounter、SharedStore
└── Remote Svelte (Svelte 5, port 5002) — 團隊成員、NanoCounter
```

---

## 2. DTS 型別自動同步

Module Federation 2.0 內建 DTS 插件，可自動產生和下載遠端模組的 TypeScript 型別定義。但在 Vite 8 + Vue 3 + Svelte 5 的組合下，遇到了多個問題。

### 2.1 `tsConfigPath` 必須指向 `tsconfig.app.json`

**問題**：Vite 模板的 `tsconfig.json` 使用 project references 結構：

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

`"files": []` 代表這個 tsconfig 本身不編譯任何檔案。DTS 插件預設讀 `tsconfig.json`，拿到空的 files，導致型別產生靜默失敗（不會報錯）。

**解法**：明確指定 `tsConfigPath`：

```ts
dts: {
  generateTypes: {
    tsConfigPath: './tsconfig.app.json',
  },
}
```

### 2.2 Vue 專案需要 `compilerInstance: 'vue-tsc'`

**問題**：DTS 插件預設用 `tsc` 編譯，但 `tsc` 不認識 `.vue` 檔案，遇到 `.vue` 的 import 會失敗。

**解法**：指定 `vue-tsc` 作為編譯器：

```ts
dts: {
  generateTypes: {
    compilerInstance: 'vue-tsc',
    tsConfigPath: './tsconfig.app.json',
  },
}
```

注意：Svelte 專案因為 expose 的是純 `.ts` 檔（mount wrapper），不需要設 `compilerInstance`。

### 2.3 `.vue` 檔案需要 `.ts` wrapper 才能產生型別（已知 Bug）

**問題**：DTS 插件在判斷要編譯哪些檔案時，用 `tsc`（不是 `vue-tsc`）呼叫 `createProgram` 來解析依賴。`tsc` 不認識 `.vue` 檔，導致 `.vue` 的 expose 被丟掉，只有 `.ts` 的 expose 進入編譯。

**GitHub Issues**（均已關閉，不打算修）：
- module-federation/core#2616 — Type file missing when using vue-tsc
- module-federation/core#3157 — vue-tsc 2.x support

**解法**：為每個 `.vue` expose 建立一個 `.ts` re-export wrapper：

```ts
// src/components/TaskList.ts
export { default } from './TaskList.vue'
```

然後 federation config 指向 `.ts` wrapper：

```ts
exposes: {
  './TaskList': './src/components/TaskList.ts',   // 指向 .ts wrapper
  './SharedStore': './src/stores/shared.ts',       // 純 .ts 不需要 wrapper
}
```

### 2.4 `consumeTypes` 的 IPv6 問題（`family: 6`）

**問題**：Vite 8 的 dev server 預設監聽在 IPv6（`::1`），但 DTS 插件的 `nativeFetch` 預設用 IPv4（`family: 4` = `127.0.0.1`）。IPv4 連不上 IPv6 server，導致下載型別時 `fetch failed`。

**現象**：終端持續輸出 `Failed to download types archive from "http://localhost:xxxx/@mf-types.zip"`。

**驗證方式**：
```bash
# 確認 server 監聽的協定
lsof -i :5001
# 如果顯示 IPv6，就需要設 family: 6
```

**解法**：

```ts
dts: {
  consumeTypes: {
    family: 6,
  },
}
```

### 2.5 Vite 8 需要手動 middleware serve `@mf-types.zip`

**問題**：DTS 插件會在 Remote 端產生 `dist/.dev-server.zip`，Host 透過 HTTP 下載 `/@mf-types.zip`。但在 Vite 8 下，Remote 的 dev server 沒有正確註冊 middleware 來 serve 這個路徑。瀏覽器訪問 `/@mf-types.zip` 會走 SPA fallback，回傳 `index.html`（content-type: text/html），DTS 插件因此判定下載失敗。

**驗證方式**：
```bash
curl -sI http://localhost:5001/@mf-types.zip
# 如果 Content-Type 是 text/html，就是這個問題
```

**解法**：在 Remote 的 vite.config.ts 加一個自訂 plugin：

```ts
import { resolve } from 'path'
import { readFileSync, existsSync } from 'fs'

// 放在 plugins 陣列的最前面
{
  name: 'serve-mf-types-zip',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/@mf-types.zip') {
        const zipPath = resolve(__dirname, 'dist/.dev-server.zip')
        if (existsSync(zipPath)) {
          const data = readFileSync(zipPath)
          res.setHeader('Content-Type', 'application/zip')
          res.setHeader('Content-Length', data.length)
          res.end(data)
          return
        }
      }
      next()
    })
  },
},
```

### 2.6 `watch.ignored` 避免 file watcher 無限迴圈

**問題**：當一個 Remote 同時啟用 `generateTypes` 和 `consumeTypes` 時，CPU 飆到 100%。

**原因**：
1. `consumeTypes` 下載型別到 `@mf-types/` 目錄
2. Vite 的 file watcher 偵測到檔案變更 → 觸發重新編譯
3. 重新編譯觸發 `generateTypes` 重新產生型別
4. 產生完成後通知 WebSocket → 又觸發 `consumeTypes` 下載
5. 無限迴圈

官方文件只提到 webpack 需要在 `watchOptions.ignored` 加入 `@mf-types`，但沒有提到 Vite 端。

**解法**：

```ts
server: {
  watch: {
    ignored: ['**/@mf-types/**'],
  },
}
```

**建議**：所有使用 DTS 的應用（Host 和 Remote）都加上這個設定。

### 2.7 Host 的 tsconfig paths 設定

DTS 下載型別到 `@mf-types/` 目錄後，TypeScript 不會自動知道去那裡找。需要在 `tsconfig.app.json` 加上 paths 映射：

```json
{
  "compilerOptions": {
    "paths": {
      "remoteVue/*": ["./@mf-types/remoteVue/*"],
      "remoteSvelte/*": ["./@mf-types/remoteSvelte/*"]
    }
  }
}
```

同理，如果 Remote 之間有依賴（例如 remote-svelte 依賴 remoteVue/SharedStore），也要在該 Remote 的 tsconfig 加上對應的 paths。

---

## 3. 跨框架整合（Vue 掛載 Svelte）

### 3.1 問題

Vue 的 `defineAsyncComponent` 只能載入 Vue 元件。Svelte 元件編譯後的 API 是 `mount(Component, { target, props })`，跟 Vue 不相容。

### 3.2 解法：Mount Wrapper + Vue Bridge

**Remote Svelte 端** — 暴露 mount 函式而不是原始元件：

```ts
// src/lib/TeamMembersMount.ts
import { mount, unmount } from 'svelte'
import TeamMembers from './TeamMembers.svelte'

export function mountTeamMembers(target: HTMLElement, props: Record<string, any> = {}) {
  const instance = mount(TeamMembers, { target, props })
  return {
    destroy() {
      unmount(instance)
    },
  }
}
```

**Host App 端** — 建立 Vue 橋接元件：

```vue
<!-- SvelteWrapper.vue -->
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  mountFn: (target: HTMLElement, props?: Record<string, any>) => { destroy: () => void }
  componentProps?: Record<string, any>
}>()

const container = ref<HTMLDivElement>()
let instance: { destroy: () => void } | null = null

onMounted(() => {
  if (container.value && props.mountFn) {
    instance = props.mountFn(container.value, props.componentProps || {})
  }
})

onUnmounted(() => {
  instance?.destroy()
  instance = null
})
</script>

<template>
  <div ref="container"></div>
</template>
```

**使用方式**：

```vue
<SvelteWrapper v-if="svelteMount" :mount-fn="svelteMount" />
```

---

## 4. Svelte 5 注意事項

### 4.1 `$` 前綴是保留字

Svelte 5 的 runes 語法（`$state`、`$derived`、`$effect`）使用 `$` 前綴。在 `.svelte` 檔案中，不能 import 以 `$` 開頭的變數名稱：

```svelte
<!-- 錯誤：會報 "The $ prefix is reserved" -->
<script>
  import { $count } from 'remoteVue/SharedStore'
</script>

<!-- 正確：用 alias 重新命名 -->
<script>
  import { $count as countStore } from 'remoteVue/SharedStore'
</script>
```

### 4.2 避免用 `$effect` 訂閱外部 store

使用 `$effect` 訂閱 nanostores 會造成無限迴圈（subscribe callback 更新 `$state` → 觸發 `$effect` 重新執行 → 重新訂閱 → callback 再次觸發）。

**解法**：改用 `onMount` / `onDestroy` 管理訂閱：

```svelte
<script>
  import { onMount, onDestroy } from 'svelte'

  let count = $state(countStore.get())
  let unsub: () => void

  onMount(() => {
    unsub = countStore.subscribe((v) => { count = v })
  })

  onDestroy(() => {
    unsub?.()
  })
</script>
```

---

## 5. 共用依賴（shared）

### 5.1 singleton 的意義

```ts
shared: {
  vue: { singleton: true },
}
```

`singleton: true` 強制整個應用只載入一份該依賴。對 Vue、React 這類不能同時存在兩個實例的框架特別重要。沒有 singleton，Host 和 Remote 各自打包一份 Vue，會導致：
- 響應式系統隔離（`ref` 互不認識）
- `provide/inject` 不通
- 重複載入浪費頻寬

### 5.2 Svelte 不需要 shared

Svelte 是編譯器，不是 runtime framework。Svelte 元件在 build 時就編譯成純 JS，執行時不需要 "Svelte runtime"，所以沒有東西需要共享。

### 5.3 nanostores 作為 shared singleton

```ts
// 所有使用 nanostores 的應用都要加
shared: {
  nanostores: { singleton: true },
}
```

這確保所有應用 import nanostores 時拿到同一個實例，建立的 atom 才能真正共享。

---

## 6. 跨應用通訊

### 6.1 Module Federation 沒有內建通訊機制

MF 2.0 的設計哲學是「共享程式碼模組」，不是「共享狀態」。跨應用通訊需要自行實作。

### 6.2 CustomEvent（瀏覽器原生）

**適用場景**：輕量事件通知、單向廣播

```ts
// 發送（Remote 端）
window.dispatchEvent(new CustomEvent('mfe:task-updated', { detail: { count } }))

// 接收（Host 端）
window.addEventListener('mfe:task-updated', (e) => {
  taskCount.value = (e as CustomEvent).detail.count
})
```

**優點**：零依賴、框架無關、簡單
**缺點**：無型別安全、難追蹤、容易拼錯事件名

### 6.3 nanostores（共享狀態）

**適用場景**：雙向資料同步、共享狀態

```ts
// 建立 store（由某個 Remote expose）
import { atom } from 'nanostores'
export const $count = atom(0)

// Vue 端使用
import { useStore } from '@nanostores/vue'
const count = useStore($count)

// Svelte 端使用（需要 alias 避免 $ 前綴）
import { $count as countStore } from 'remoteVue/SharedStore'
let count = $state(countStore.get())
onMount(() => {
  unsub = countStore.subscribe((v) => { count = v })
})
```

**優點**：響應式、型別安全、框架無關、輕量（~1KB）
**缺點**：需要額外依賴、需要設為 shared singleton

### 6.4 建議

| 需求 | 選擇 |
|------|------|
| 簡單的事件通知（不需要回傳值） | CustomEvent |
| 共享狀態、雙向同步 | nanostores |
| 兩者可以混用 | 在同一個 Host 中共存沒有問題 |

---

## 7. CSS 隔離

### 7.1 `color-scheme` 汙染問題

Vite 模板的全域 CSS 包含 `color-scheme: light dark`，會影響瀏覽器對表單元素（input、select 等）的原生渲染。當多個應用各自帶有全域 CSS 時，會互相汙染。

**現象**：Remote 獨立運行時 input 顯示正常，但在 Host 中背景色不一致。

**根本原因**：input 沒有明確設 `background-color`，依賴了 `color-scheme` 的原生行為，在不同的 Host 背景下視覺表現不同。

**解法**：
- 所有元件的表單元素明確指定 `background-color` 和 `color`
- 統一所有應用的配色方案
- 清理模板自帶的全域 CSS，避免不必要的樣式汙染

### 7.2 Vue scoped style 的保護

Vue 的 `<style scoped>` 會自動加上 `data-v-xxx` 屬性選擇器，避免樣式洩漏到其他元件。但這只保護 Vue 元件之間，對 Svelte 元件無效。

Svelte 的 `<style>` 預設也是 scoped（自動加上 class hash），但 `:global()` 會洩漏。

**建議**：各子應用避免使用全域樣式，表單元素明確指定所有視覺屬性。

---

## 8. TypeScript 版本

### 8.1 TS 6.0 與 DTS 插件不相容

`@module-federation/dts-plugin@2.3.3` 的 peer dependency 要求 `typescript@^4.9.0 || ^5.0.0`。Vite 8 模板預裝的 TS 6.0 不在支援範圍內。

**解法**：降級到 TypeScript 5.8：

```bash
pnpm add -D typescript@~5.8
```

### 8.2 `noUnusedLocals` 會導致 DTS 產生失敗

`tsconfig.app.json` 的 `noUnusedLocals: true` 會讓 `vue-tsc` 在遇到未使用的 import 時報錯，導致 DTS 插件靜默失敗（不產生型別，也不顯示錯誤）。

**解法**：
- 確保 expose 的元件沒有未使用的 import
- 開啟 `displayErrorInTerminal: true` 來及早發現問題

---

## 9. 完整的 DTS 設定參考

### Remote Vue（Vue 3）

```ts
dts: {
  generateTypes: {
    compilerInstance: 'vue-tsc',
    tsConfigPath: './tsconfig.app.json',
  },
  displayErrorInTerminal: true,
},
```

### Remote Svelte（Svelte 5）

```ts
dts: {
  generateTypes: {
    tsConfigPath: './tsconfig.app.json',
  },
  consumeTypes: {
    family: 6,
  },
  displayErrorInTerminal: true,
},
```

### Host App（Vue 3）

```ts
dts: {
  consumeTypes: {
    family: 6,
  },
},
```

### 所有應用的 server 設定

```ts
server: {
  watch: {
    ignored: ['**/@mf-types/**'],
  },
},
```

---

## 10. 踩坑清單速查

| 現象 | 原因 | 解法 |
|------|------|------|
| DTS 靜默失敗，不產生型別 | `tsconfig.json` 的 `files: []` | 設 `tsConfigPath: './tsconfig.app.json'` |
| `.vue` expose 沒有產生型別 | DTS 插件用 tsc 解析依賴，不認識 .vue | 建立 `.ts` re-export wrapper |
| `Failed to download @mf-types.zip` | IPv4 vs IPv6 不匹配 | `consumeTypes: { family: 6 }` |
| 下載 zip 得到 HTML | Vite 8 SPA fallback | 加自訂 middleware serve zip |
| CPU 100% 無限迴圈 | file watcher + DTS 循環觸發 | `server.watch.ignored: ['**/@mf-types/**']` |
| `The $ prefix is reserved` | Svelte 5 保留字衝突 | import 時用 alias 重新命名 |
| `$effect` 無限迴圈 | subscribe callback 更新 $state | 改用 onMount/onDestroy |
| IDE 找不到 remote 模組 | tsconfig 沒有 paths 映射 | 加 `paths: { "remoteXxx/*": ["./@mf-types/remoteXxx/*"] }` |
| DTS 產生失敗但不報錯 | 元件有 TS 編譯錯誤 | 開啟 `displayErrorInTerminal: true` |
| TypeScript peer dependency 警告 | TS 6.0 不在支援範圍 | 降級到 TS 5.8 |
