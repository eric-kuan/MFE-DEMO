# MFE Demo — Module Federation × Vite × Vue × Svelte

跨框架的微前端示範專案：一個 **Vue 3 Host** 整合 **Vue 3** 與 **Svelte 5** 兩個 Remote，涵蓋 11 個常見微前端場景，從元件載入、跨應用通訊、共享狀態，到動態載入、版本控管、錯誤降級皆有實作。

> 採用官方 [`@module-federation/vite`](https://github.com/module-federation/core)（Module Federation 2.0），相容 Vite 5/6/7/**8**。

---

## 架構

```
┌────────────────────────────────────────────────────────────┐
│                  host-app  (Vue 3, :5003)                  │
│                  vue-router · 11 個 Demo 場景               │
└─────────────────────┬──────────────────────┬───────────────┘
                      │                      │
                      │  Module Federation   │
                      ▼                      ▼
        ┌─────────────────────┐    ┌──────────────────────┐
        │  remote-vue (:5001) │    │ remote-svelte (:5002)│
        │  Vue 3              │    │ Svelte 5             │
        │  · 11 個元件         │◀───│ 消費 SharedStore     │
        │  · SharedStore      │    │ · 4 個 Mount Wrapper │
        │  · version          │    └──────────────────────┘
        └─────────────────────┘
        ┌─────────────────────┐
        │  dynamicRemote (:5004)  ← Demo 10 用，runtime 動態註冊
        │  remote-vue 的次要 build │
        └─────────────────────┘
```

| 應用 | Port | 框架 | 角色 |
|------|------|------|------|
| `host-app` | 5003 | Vue 3 | Host，整合所有 Demo |
| `remote-vue` | 5001 | Vue 3 | Remote A，提供主要元件與共享 store |
| `remote-svelte` | 5002 | Svelte 5 | Remote B，跨框架示範 |
| `remote-vue`（dynamic build） | 5004 | Vue 3 | 動態載入 Demo 用，host config 不感知 |

---

## 技術棧

- **Vite 8** + **TypeScript 5.8**
- **Vue 3.5** / **Svelte 5**
- **`@module-federation/vite` 1.14**（MF 2.0、含 DTS、Runtime Plugin）
- **nanostores** 作為跨框架共享狀態（shared singleton）
- **pnpm** 作為套件管理工具

---

## 快速開始

需要 Node 20+ 與 pnpm。三個應用各自獨立，**請先啟動 Remote 再啟動 Host**（否則 Host 會抓不到 `remoteEntry.js`）。

```bash
# Terminal 1 — Remote A
cd remote-vue && pnpm install && pnpm dev      # http://localhost:5001

# Terminal 2 — Remote B
cd remote-svelte && pnpm install && pnpm dev   # http://localhost:5002

# Terminal 3 — Host
cd host-app && pnpm install && pnpm dev        # http://localhost:5003
```

打開 <http://localhost:5003> 即可看到首頁的架構圖與 11 個 Demo。

> Demo 10（動態載入）需要額外啟動 dynamic build：
> ```bash
> cd remote-vue && pnpm vite --config vite.config.dynamic.ts
> ```

---

## 11 個 Demo 場景

| # | 主題 | 重點 |
|---|------|------|
| 1 | 跨框架元件載入 + 主題切換 | CSS Variables 控制主題 |
| 2 | 跨應用事件通訊 | 原生 `CustomEvent` |
| 3 | 跨框架共享狀態 | nanostores（Vue / Svelte / Host 三方同步）|
| 4 | 錯誤降級 Fallback UI | Remote 失效時的優雅降級 |
| 5 | 路由跳轉 | Host 透過 callback 控制 URL |
| 6 | 權限控管 | props + nanostores |
| 7 | 獨立部署演示 | HMR live reload |
| 8 | 表單提交 | `onSubmit` callback 回傳資料 |
| 9 | 版本相容性檢查 | SemVer + remote `version` |
| 10 | 動態載入 Remote | Runtime API（host 不感知）|
| 11 | Remote 自行呼叫 API | Remote 內部處理 loading / error |

---

## 跨框架整合機制

### 1. Svelte 用 Mount Wrapper 暴露

Vue 的 `defineAsyncComponent` 不認識 Svelte 元件，因此 Remote-Svelte 暴露 **mount 函式**而非元件本身：

```ts
// remote-svelte/src/lib/TeamMembersMount.ts
export function mountTeamMembers(target, props) {
  const instance = mount(TeamMembers, { target, props })
  return { destroy: () => unmount(instance) }
}
```

Host 端用 `SvelteWrapper.vue` 在 `onMounted` 時呼叫 mount 函式，把 DOM 控制權交給 Svelte。

### 2. nanostores 作為跨框架共享狀態

由 `remote-vue` 暴露 `./SharedStore`，Host 與 Remote-Svelte 都消費同一個實例（透過 `shared.singleton: true`）。Vue 用 `@nanostores/vue`，Svelte 用 `subscribe` + `onMount/onDestroy`。

### 3. 通訊方式選擇

| 需求 | 推薦 |
|------|------|
| 簡單事件廣播（不需回傳） | `CustomEvent` |
| 雙向同步、共享狀態 | nanostores |

---

## DTS 自動同步

Module Federation 2.0 內建 DTS：Remote 產 `@mf-types.zip`，Host 自動下載解壓到 `@mf-types/` 並透過 `tsconfig.paths` 對應。本專案三個應用都已配置完成，IDE 可直接補完 `remoteVue/TaskList`、`remoteSvelte/TeamMembers` 等 import。

⚠️ Vite 8 環境下踩到不少坑（IPv6 / SPA fallback / file watcher 迴圈 / `.vue` re-export wrapper / TS 6 不相容…），完整紀錄請見 [`host-app/src/assets/MFE-DEMO-NOTE.md`](./host-app/src/assets/MFE-DEMO-NOTE.md)。

---

## 目錄結構

```
MFE-DEMO/
├── host-app/         # Host (Vue 3, :5003) — 詳見 host-app/README.md
├── remote-vue/       # Remote A (Vue 3, :5001 + :5004) — 詳見 remote-vue/README.md
├── remote-svelte/    # Remote B (Svelte 5, :5002) — 詳見 remote-svelte/README.md
└── README.md         # 本檔案
```

---

## 延伸閱讀

- [Module Federation 官方文件](https://module-federation.io/)
- [`@module-federation/vite`](https://github.com/module-federation/vite)
- [`MFE-DEMO-NOTE.md`](./host-app/src/assets/MFE-DEMO-NOTE.md) — 開發踩坑全記錄
