# remote-vue

MFE Demo 的 **Remote A**（Vue 3），暴露 11 個元件、一個共享 store 與版本資訊給 Host 與其他 Remote 使用。也包含一份次要 build (`vite.config.dynamic.ts`) 用來示範 Demo 10 的 runtime 動態載入。

| | |
|---|---|
| **角色** | Remote |
| **Port** | `5001`（主要 build）／ `5004`（dynamic build，Demo 10 用） |
| **框架** | Vue 3.5 |
| **被誰消費** | `host-app`、`remote-svelte`（消費 `SharedStore`） |

---

## 啟動

```bash
pnpm install
pnpm dev      # 主要 remote → http://localhost:5001
pnpm build    # vue-tsc + vite build
pnpm preview

# Demo 10 動態 remote（另開 terminal）
pnpm vite --config vite.config.dynamic.ts   # http://localhost:5004
```

可以單獨打開 <http://localhost:5001> 預覽（`main.ts` 有掛載 `App.vue` 作為獨立模式）。

---

## Exposes

[`vite.config.ts`](./vite.config.ts) — 主要 build：

```ts
federation({
  name: 'remoteVue',
  filename: 'remoteEntry.js',
  exposes: {
    './TaskList':     './src/components/TaskList.ts',
    './StatusCard':   './src/components/StatusCard.ts',
    './NanoCounter':  './src/components/NanoCounter.ts',
    './ProjectCard':  './src/components/ProjectCard.ts',
    './NavDemo':      './src/components/NavDemo.ts',
    './Announcement': './src/components/Announcement.ts',
    './DailyReport':  './src/components/DailyReport.ts',
    './SystemInfo':   './src/components/SystemInfo.ts',
    './UserList':     './src/components/UserList.ts',
    './SharedStore':  './src/stores/shared.ts',
    './version':      './src/version.ts',
  },
  shared: {
    vue:               { singleton: true, requiredVersion: '^3.5.0' },
    nanostores:        { singleton: true },
    '@nanostores/vue': { singleton: true },
  },
})
```

[`vite.config.dynamic.ts`](./vite.config.dynamic.ts) — Demo 10 用的次要 build，名稱 `dynamicRemote`，僅暴露 `./DynamicWidget`，由 Host 在 runtime 用 `registerRemotes` 動態註冊。

### Exposes 對照表

| 模組 | 用途 | 對應 Demo |
|------|------|-----------|
| `./TaskList` | 任務清單元件 | Demo 1, 2, 4, 7 |
| `./StatusCard` | 統計卡片，接收 CustomEvent | Demo 2 |
| `./NanoCounter` | 計數器，使用 SharedStore | Demo 3 |
| `./ProjectCard` | 專案卡片 | 各專案頁 |
| `./NavDemo` | 路由跳轉示範 | Demo 5 |
| `./UserList` | 權限控管元件 | Demo 6 |
| `./Announcement` | HMR 演示元件 | Demo 7 |
| `./DailyReport` | 表單元件 | Demo 8 |
| `./SystemInfo` | API 呼叫示範 | Demo 11 |
| `./SharedStore` | nanostores（`$count`、`$messages`） | Demo 3, 6 |
| `./version` | `{ name, version, minHostVersion }` | Demo 9 |

---

## 為什麼 Exposes 都指向 `.ts` 而不是 `.vue`

Module Federation 的 DTS 插件用 `tsc` 解析依賴圖，**`tsc` 不認識 `.vue`**，會把 `.vue` expose 默默跳過、不產型別。

解法：每個元件配一個 `.ts` re-export wrapper：

```ts
// src/components/TaskList.ts
export { default } from './TaskList.vue'
```

federation config 都指向 `.ts` wrapper，這樣 DTS 才能正確產生型別。

> 純 `.ts` expose（`SharedStore`、`version`）不需要 wrapper。

---

## DTS 設定

```ts
dts: {
  generateTypes: {
    compilerInstance: 'vue-tsc',          // .vue 必須用 vue-tsc 編譯
    tsConfigPath: './tsconfig.app.json',  // 不能用 tsconfig.json（files: []）
  },
  displayErrorInTerminal: true,
}
```

每次 dev 或 build，DTS 會在 `dist/.dev-server.zip` 產生型別包，Host 透過 HTTP 下載解壓。本專案另外加了一個 middleware 手動 serve `/@mf-types.zip`，繞過 Vite 8 SPA fallback 的問題：

```ts
// vite.config.ts
{
  name: 'serve-mf-types-zip',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/@mf-types.zip') {
        const data = readFileSync(resolve(__dirname, 'dist/.dev-server.zip'))
        res.setHeader('Content-Type', 'application/zip')
        res.end(data)
        return
      }
      next()
    })
  },
}
```

---

## 目錄

```
src/
├── App.vue                # 獨立預覽用
├── main.ts
├── style.css
├── version.ts             # 對外暴露的版本資訊
├── stores/
│   └── shared.ts          # $count、$messages、increment/decrement/sendMessage
└── components/
    ├── TaskList.vue + TaskList.ts
    ├── StatusCard.vue + StatusCard.ts
    ├── NanoCounter.vue + NanoCounter.ts
    ├── ProjectCard.vue + ProjectCard.ts
    ├── NavDemo.vue + NavDemo.ts
    ├── Announcement.vue + Announcement.ts
    ├── DailyReport.vue + DailyReport.ts
    ├── SystemInfo.vue + SystemInfo.ts
    ├── UserList.vue + UserList.ts
    ├── DynamicWidget.vue + DynamicWidget.ts  # 僅 dynamic build 暴露
    └── HelloWorld.vue
```

---

## Server 設定

```ts
server: {
  port: 5001,
  origin: 'http://localhost:5001',
}
```

> ℹ️ 主要 build 沒有設 `watch.ignored` — 因為它只 generate、不 consume 型別，沒有迴圈問題。

---

## TypeScript 注意事項

- **必須用 TS 5.8** —— `@module-federation/dts-plugin@2.3.3` 的 peer 不接受 TS 6.0。
- **`noUnusedLocals` 會讓 DTS 靜默失敗** —— 確保 expose 的元件沒有未使用的 import；開啟 `displayErrorInTerminal: true` 及早發現問題。

完整的踩坑清單見 [`../host-app/src/assets/MFE-DEMO-NOTE.md`](../host-app/src/assets/MFE-DEMO-NOTE.md)。

---

## 相關文件

- [`../README.md`](../README.md) — 整個專案總覽
- [`../host-app/README.md`](../host-app/README.md) — Host 端如何消費這些 expose
