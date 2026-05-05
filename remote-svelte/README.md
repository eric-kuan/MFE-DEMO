# remote-svelte

MFE Demo 的 **Remote B**（Svelte 5），示範跨框架微前端整合：用 mount wrapper 把 Svelte 元件暴露給 Vue Host 使用，並消費 `remote-vue` 暴露的 nanostores 共享狀態。

| | |
|---|---|
| **角色** | Remote |
| **Port** | `5002` |
| **框架** | Svelte 5（runes 模式） |
| **依賴** | 消費 `remote-vue` 的 `./SharedStore` |
| **被誰消費** | `host-app` |

---

## 啟動

```bash
pnpm install
pnpm dev      # http://localhost:5002
pnpm build    # vite build
pnpm check    # svelte-check + tsc
pnpm preview
```

⚠️ 因為消費了 `remote-vue/SharedStore`，啟動前請確保 `remote-vue` (5001) 已啟動。

---

## Exposes

[`vite.config.ts`](./vite.config.ts)：

```ts
federation({
  name: 'remoteSvelte',
  filename: 'remoteEntry.js',
  remotes: {
    remoteVue: { entry: 'http://localhost:5001/remoteEntry.js', type: 'module', ... },
  },
  exposes: {
    './TeamMembers':  './src/lib/TeamMembersMount.ts',
    './NanoCounter':  './src/lib/NanoCounterMount.ts',
    './ProjectCard':  './src/lib/ProjectCardMount.ts',
    './ProjectItems': './src/lib/ProjectItemsMount.ts',
  },
  shared: {
    nanostores: { singleton: true },
  },
})
```

注意四個 expose 都是 **`*Mount.ts`**，不是 `.svelte` 檔案。

---

## 為什麼暴露 Mount 函式而不是 Svelte 元件

Vue 端的 `defineAsyncComponent` 只能載入 Vue 元件。Svelte 5 編譯後的 API 是：

```ts
import { mount, unmount } from 'svelte'
const instance = mount(Component, { target, props })
unmount(instance)
```

跟 Vue 的元件介面完全不相容。解法：**每個 Svelte 元件配一個 `*Mount.ts` wrapper**，暴露純函式給 Host：

```ts
// src/lib/TeamMembersMount.ts
import { mount, unmount } from 'svelte'
import TeamMembers from './TeamMembers.svelte'

export function mountTeamMembers(target: HTMLElement, props = {}) {
  const instance = mount(TeamMembers, { target, props })
  return { destroy: () => unmount(instance) }
}
```

Host 端用 `SvelteWrapper.vue`（一個 Vue 元件）在 `onMounted` 時呼叫 mount 函式，把 DOM 控制權交給 Svelte：

```vue
<SvelteWrapper :mount-fn="mountTeamMembers" :component-props="{ title: '團隊' }" />
```

> 這也是為什麼 expose 不需要 `.ts` re-export wrapper 的問題（Vue 端那種）—— 這裡本來就是 `.ts`。

---

## 消費 remote-vue 的 SharedStore

Svelte 端 import 跨應用 store：

```svelte
<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  // Svelte 5 中 $ 是保留字，必須用 alias
  import { $count as countStore, increment } from 'remoteVue/SharedStore'

  let count = $state(countStore.get())
  let unsub: () => void

  onMount(() => {
    unsub = countStore.subscribe((v) => { count = v })
  })

  onDestroy(() => unsub?.())
</script>
```

兩個 Svelte 5 的細節：

1. **`$` 前綴是保留字** — 不能直接 `import { $count }`，要用 `import { $count as countStore }`，否則編譯器報 `The $ prefix is reserved`。
2. **不要用 `$effect` 訂閱外部 store** — `$effect` 訂閱 → callback 改 `$state` → 觸發 `$effect` 重跑 → 重新訂閱 → 無限迴圈。改用 `onMount` / `onDestroy` 管理生命週期。

`tsconfig.app.json` 中也加了 paths 讓 IDE 認識：

```json
{
  "compilerOptions": {
    "paths": {
      "remoteVue/*": ["./@mf-types/remoteVue/*"]
    }
  }
}
```

---

## DTS 設定

```ts
dts: {
  generateTypes: {
    tsConfigPath: './tsconfig.app.json',  // 不需要 vue-tsc，因為 expose 是純 .ts
  },
  consumeTypes: {
    family: 6,                            // Vite 8 dev server 監聽 IPv6
  },
  displayErrorInTerminal: true,
}
```

```ts
server: {
  port: 5002,
  origin: 'http://localhost:5002',
  watch: { ignored: ['**/@mf-types/**'] },  // generate + consume 並存，必須加
}
```

### Vite 8 + DTS 的兩個 workaround

1. **手動 serve `@mf-types.zip`** — Vite 8 的 SPA fallback 會把 `/@mf-types.zip` 當路由處理回傳 HTML。`vite.config.ts` 第一個 plugin `serve-mf-types-zip` 直接從 `dist/.dev-server.zip` 讀檔回傳 `application/zip`。
2. **`consumeTypes.family: 6`** — DTS 預設用 IPv4 fetch，但 Vite 8 dev server 監聽 `::1`，連不上。

---

## 為什麼 shared 沒有列 `svelte`

> Svelte 是**編譯器**，不是 runtime framework。Svelte 元件在 build 時就編譯成純 JS，runtime 不需要 "Svelte runtime"，所以沒有東西需要共享。

只需要把 `nanostores` 設為 `singleton: true`，確保 Vue / Svelte / Host 拿到同一個 store 實例。

---

## 目錄

```
src/
├── App.svelte              # 獨立預覽用
├── main.ts
├── app.css
└── lib/
    ├── TeamMembers.svelte    + TeamMembersMount.ts
    ├── NanoCounter.svelte    + NanoCounterMount.ts
    ├── ProjectCard.svelte    + ProjectCardMount.ts
    ├── ProjectItems.svelte   + ProjectItemsMount.ts
    └── Counter.svelte        # 模板自帶範例
```

---

## 相關文件

- [`../README.md`](../README.md) — 整個專案總覽
- [`../host-app/README.md`](../host-app/README.md) — Host 端的 `SvelteWrapper.vue` 橋接機制
- [`../host-app/src/assets/MFE-DEMO-NOTE.md`](../host-app/src/assets/MFE-DEMO-NOTE.md) — 完整踩坑紀錄
