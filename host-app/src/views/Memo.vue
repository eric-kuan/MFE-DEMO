<script setup lang="ts">
import { ref } from 'vue'

const openSections = ref<Set<string>>(new Set())

function toggle(id: string) {
  if (openSections.value.has(id)) {
    openSections.value.delete(id)
  } else {
    openSections.value.add(id)
  }
  openSections.value = new Set(openSections.value)
}

function isOpen(id: string) {
  return openSections.value.has(id)
}

// 為什麼選 MFE — 方案比較
const approachRows = [
  {
    label: 'Monorepo',
    desc: '所有程式碼放同一個 repo，統一建構',
    fit: 'bad',
    reason: '要求同一個 repo、同一套 CI/CD。跨組織無法共享 repo 權限，程式碼所有權不明確',
  },
  {
    label: 'npm 套件',
    desc: '把元件打包成 npm package 發佈',
    fit: 'mid',
    reason: '可行但版本更新需要重新安裝、重新部署。無法 runtime 即時更新，發布流程耦合',
  },
  {
    label: 'iframe',
    desc: '用 iframe 嵌入另一個應用',
    fit: 'mid',
    reason: '隔離性最強，但效能差、跨 iframe 通訊複雜、UX 不一致、SEO 不友善',
  },
  {
    label: 'Web Components',
    desc: '用瀏覽器原生 Custom Elements',
    fit: 'mid',
    reason: '框架無關，但與 Vue/Svelte 的響應式系統整合困難，缺乏成熟的共用依賴管理和型別同步',
  },
  {
    label: 'Module Federation',
    desc: 'Runtime 動態載入遠端模組',
    fit: 'good',
    reason: '專為跨團隊、獨立部署設計。雙方各自開發、各自部署，Host runtime 載入 Remote 元件，無需重新打包',
  },
]

const comparisonRows = [
  { label: '維護方', originjs: '社群（Origin.js）', mf: '官方團隊（Zack Jackson）' },
  { label: '最新版本', originjs: '1.4.1（2025-02）', mf: '1.14.5（2026-04）' },
  { label: 'Open Issues', originjs: '233 個', mf: '3 個' },
  { label: '維護狀態', originjs: '趨緩，近一年無實質更新', mf: '積極維護，66 個 releases' },
  { label: 'Vite 相容性', originjs: '鎖定 Vite 4', mf: 'Vite 5 / 6 / 7 / 8' },
  { label: 'Vue 3 支援', originjs: '✓', mf: '✓' },
  { label: 'Svelte 支援', originjs: '基本支援，無範例', mf: '✓ 有官方範例' },
  { label: 'Dev 模式', originjs: 'Remote 需先 build', mf: '支援 live reload' },
  { label: 'MF 版本', originjs: '1.0 概念', mf: '2.0（Runtime Plugin、Manifest、型別提示）' },
  { label: 'DTS 型別同步', originjs: '✗ 不支援', mf: '✓ 內建' },
]

const sections = [
  {
    id: 'collaboration',
    icon: '🤝',
    title: '跨團隊合作注意事項',
    color: '#ff6b35',
    items: [
      {
        subtitle: '介面合約 — 雙方怎麼約定元件的「長相」？',
        points: [
          '當互助營造開發一個元件給網宇使用時，雙方需要明確知道：這個元件接受哪些參數（props）、會發出哪些事件',
          '舉例：互助提供一個「工程進度表」元件，它需要 projectId（字串）和 onStatusChange（callback 函式）兩個參數',
          'Module Federation 內建 DTS 型別同步，Remote 端修改元件的參數後，Host 端的 IDE 會自動更新型別提示，立刻看到哪裡需要修改',
          '建議額外建立一個共享的 npm 型別套件（如 @project/mfe-contracts），作為雙方的「合約文件」，即使 DTS 同步暫時失敗也有明確的參考',
          '型別套件範例：export interface ProgressTableProps { projectId: string; onStatusChange?: (status: string) => void; }',
        ],
      },
      {
        subtitle: '路由跳轉 — Remote 元件想換頁怎麼辦？',
        points: [
          '原則：路由由 Host（網宇）統一管理，Remote（互助）不直接操作瀏覽器的網址列',
          '原因：如果雙方各自操作 router，會造成路由衝突和不可預期的跳轉行為',
          '解法：Host 在載入 Remote 元件時，傳入一個「導航函式」作為 prop',
          '舉例：Host 傳入 onNavigate 函式 → Remote 元件內的「查看詳情」按鈕呼叫 onNavigate({ path: "/project/123" }) → Host 收到後執行 router.push("/project/123")',
          '替代方案：如果不想用 prop 耦合，可以用 CustomEvent 廣播 — Remote 發送 window.dispatchEvent(new CustomEvent("mfe:navigate", { detail: { path: "/project/123" } }))，Host 監聽後導航',
        ],
      },
      {
        subtitle: '權限控管 — Remote 怎麼知道使用者能看什麼？',
        points: [
          '原則：認證（登入）由 Host 集中管理，Remote 只「消費」認證狀態，不自己做登入',
          'Host 在載入 Remote 元件時，透過 props 傳入使用者資訊和權限清單',
          '舉例：Host 傳入 auth = { user: { name: "王小明", roles: ["pm"] }, permissions: ["view:schedule", "edit:progress"] }',
          'Remote 元件內部根據 permissions 決定顯示哪些功能 — 例如有 edit:progress 權限才顯示「更新進度」按鈕',
          '安全原則：不要把原始的 JWT Token 直接當 prop 傳遞。改用 getToken() 函式，讓 Remote 需要呼叫 API 時才取得 token',
          '即使 Remote 的 JavaScript 被載入，沒有正確的 token 就無法呼叫後端 API，權限仍受後端保護',
        ],
      },
      {
        subtitle: '共享狀態 — 兩邊怎麼共享資料？',
        points: [
          '問題：Host（Vue）和 Remote（Svelte）是不同框架，Vue 的 Pinia 和 Svelte 的 store 互不相通',
          '解法：使用 nanostores — 一個框架無關的輕量狀態管理工具（僅 ~1KB）',
          '原理：將 nanostores 設為 shared singleton，所有應用共享同一個實例。在任何地方建立的 atom（狀態），其他應用都能讀取和修改',
          '舉例（共享使用者偏好）：Remote 建立 export const $locale = atom("zh-TW") → Host 和 Remote 都能讀取和切換語言',
          '舉例（跨元件通訊）：本 Demo 的聊天室功能 — Vue 端和 Svelte 端共享同一個訊息陣列，任一邊發送訊息，另一邊即時同步顯示',
          '在 federation 設定中，所有使用 nanostores 的應用都要加 shared: { nanostores: { singleton: true } }，確保拿到同一份實例',
        ],
      },
      {
        subtitle: 'CSS 管理 — 怎麼避免樣式互相干擾？',
        points: [
          '問題：Remote 的全域 CSS（如 body、h1 的樣式）會影響 Host 的頁面，反之亦然。本 Demo 實際遇到 input 背景色在 Host 中變黑的問題',
          '核心原則：Host 擁有全域樣式的控制權（:root、body、主題色），Remote 只帶 scoped 樣式，不設定任何全域選擇器',
          'Vue 的 <style scoped> 和 Svelte 的 <style> 都有內建的作用域隔離，會自動加上 hash 避免 class 衝突',
          '但元素選擇器（h1 {}、input {}）不受 scoped 保護 — 所以 Remote 元件內不要用元素選擇器，改用 class 選擇器',
          '建議：雙方共同定義一份 Design Tokens（CSS Variables），例如 --ds-color-primary、--ds-spacing-md，Host 在 :root 注入，Remote 用 var(--ds-color-primary) 消費',
          '進階方案：如果需要完全隔離，可以用 Shadow DOM 封裝 Remote 的掛載點，CSS 完全進不去也出不來，但主題色仍可透過 CSS Variables 穿透',
        ],
      },
      {
        subtitle: '版本管理 — Remote 改了介面怎麼辦？',
        points: [
          '遵循 SemVer（語意化版本）管理合約：新增可選參數 = PATCH、新增必填參數 = MINOR、刪除或重新命名參數 = MAJOR',
          '原則「先加後刪」：先新增新介面 → 雙方都升級 → 再刪除舊介面，至少保留一個版本的向下相容期',
          '舉例：互助想把 projectId 改名為 id — 先同時支援兩個名稱 → 網宇更新後 → 再移除舊的 projectId',
          'DTS 型別同步在這裡發揮價值：互助改了參數，網宇的 IDE 會立刻標紅，不用等到執行時才發現錯誤',
          '防禦性程式碼：Remote 端可以對 props 做預設值處理，例如 userId = props.userId ?? "unknown"，避免 Host 還沒升級時直接崩潰',
        ],
      },
      {
        subtitle: '錯誤降級 — Remote 掛了 Host 會怎樣？',
        points: [
          'Module Federation 是 runtime 載入，如果 Remote 的 server 離線或元件出錯，需要優雅處理',
          'Vue 的 Suspense + fallback：Remote 載入中顯示「載入中...」，載入失敗顯示「此功能暫時無法使用」',
          '舉例：本 Demo 中如果關掉 Remote Svelte 的 server（port 5002），Host 的其他功能完全不受影響，只有 Svelte 區塊顯示 fallback',
          '進階：可以加入重試機制 — @module-federation/retry-plugin 支援自動重試和 circuit breaker（連續失敗 N 次後暫停嘗試）',
          '最重要的是：一個 Remote 的失敗不應該拖垮整個應用。每個 Remote 的載入都應該有獨立的錯誤處理',
        ],
      },
    ],
  },
  {
    id: 'dts',
    icon: '📝',
    title: 'DTS 型別自動同步',
    color: '#3498db',
    items: [
      {
        subtitle: 'tsConfigPath 必須指向 tsconfig.app.json',
        points: [
          'Vite 模板的 tsconfig.json 使用 project references，files: [] 是空的',
          'DTS 插件預設讀 tsconfig.json，拿到空的 files → 靜默失敗',
          '解法：generateTypes.tsConfigPath: \'./tsconfig.app.json\'',
        ],
      },
      {
        subtitle: 'Vue 專案需要 compilerInstance: \'vue-tsc\'',
        points: [
          'DTS 插件預設用 tsc 編譯，tsc 不認識 .vue 檔案',
          '需要指定 vue-tsc 作為編譯器',
          'Svelte 專案因為 expose 的是純 .ts 檔，不需要此設定',
        ],
      },
      {
        subtitle: '.vue 檔案需要 .ts wrapper（已知 Bug）',
        points: [
          'DTS 插件用 tsc（非 vue-tsc）的 createProgram 解析依賴',
          'tsc 不認識 .vue → expose 的 .vue 檔被丟掉',
          '解法：建立 .ts re-export wrapper（export { default } from \'./Comp.vue\'）',
          'GitHub Issues #2616, #3157 均已關閉，官方不打算修',
        ],
      },
      {
        subtitle: 'IPv6 連線問題（family: 6）',
        points: [
          'Vite 8 dev server 預設監聽 IPv6（::1）',
          'DTS 插件的 nativeFetch 預設用 IPv4（family: 4）',
          'IPv4 連不上 IPv6 server → fetch failed',
          '解法：consumeTypes: { family: 6 }',
        ],
      },
      {
        subtitle: 'Vite 8 需要手動 middleware serve @mf-types.zip',
        points: [
          'Remote 產生的 zip 沒有被 Vite dev server 正確 serve',
          '瀏覽器訪問 /@mf-types.zip 會走 SPA fallback → 回傳 index.html',
          '解法：在 Remote 的 plugins 最前面加自訂 configureServer middleware',
        ],
      },
      {
        subtitle: 'watch.ignored 避免 file watcher 無限迴圈',
        points: [
          '同時啟用 generateTypes + consumeTypes → CPU 100%',
          '原因：consumeTypes 下載到 @mf-types/ → file watcher 觸發重編 → generateTypes 重新產生 → WebSocket 通知 → 再次下載',
          '解法：server.watch.ignored: [\'**/@mf-types/**\']',
          '官方文件只提到 webpack 的 watchOptions.ignored，漏了 Vite',
        ],
      },
      {
        subtitle: 'displayErrorInTerminal: true',
        points: [
          'DTS 插件預設靜默失敗（不顯示錯誤）',
          '開啟後才能在終端看到型別產生的具體錯誤',
          '強烈建議所有 Remote 都開啟此選項',
        ],
      },
    ],
  },
  {
    id: 'cross-framework',
    icon: '🔗',
    title: '跨框架整合',
    color: '#9c27b0',
    items: [
      {
        subtitle: 'Vue 掛載 Svelte 元件',
        points: [
          'Svelte 元件編譯後的 API：mount(Component, { target, props })',
          'Vue 的 defineAsyncComponent 只能載入 Vue 元件',
          '解法：Remote Svelte 暴露 mount wrapper 函式，Host 用 SvelteWrapper.vue 橋接',
          'SvelteWrapper 在 onMounted 時呼叫 mountFn，onUnmounted 時 destroy',
        ],
      },
      {
        subtitle: 'Svelte 5 注意事項',
        points: [
          '$ 前綴是保留字（runes 語法），import 時要用 alias 重新命名',
          '避免用 $effect 訂閱外部 store（會造成無限迴圈）',
          '改用 onMount / onDestroy 管理 store 訂閱',
        ],
      },
    ],
  },
  {
    id: 'shared',
    icon: '📦',
    title: '共用依賴（shared）',
    color: '#ff6b35',
    items: [
      {
        subtitle: 'singleton 的意義',
        points: [
          '強制整個應用只載入一份該依賴',
          'Vue / React 必須 singleton — 否則響應式系統隔離、provide/inject 不通',
          '沒有 singleton → Host 和 Remote 各自打包一份 → 重複載入 + 狀態隔離',
        ],
      },
      {
        subtitle: 'Svelte 不需要 shared',
        points: [
          'Svelte 是編譯器，不是 runtime framework',
          '元件 build 時就編譯成純 JS，執行時不需要 Svelte runtime',
        ],
      },
      {
        subtitle: 'nanostores 作為共享狀態',
        points: [
          '所有使用 nanostores 的應用都要設 shared: { nanostores: { singleton: true } }',
          '確保所有應用拿到同一個 nanostores 實例',
          '建立的 atom 才能真正跨應用共享',
        ],
      },
    ],
  },
  {
    id: 'communication',
    icon: '📡',
    title: '跨應用通訊',
    color: '#ffd700',
    items: [
      {
        subtitle: 'MF 2.0 沒有內建通訊機制',
        points: [
          '設計哲學是「共享程式碼模組」，不是「共享狀態」',
          '跨應用通訊需要自行實作',
        ],
      },
      {
        subtitle: 'CustomEvent（瀏覽器原生）',
        points: [
          '適用：輕量事件通知、單向廣播',
          '優點：零依賴、框架無關',
          '缺點：無型別安全、難追蹤',
        ],
      },
      {
        subtitle: 'nanostores（共享狀態）',
        points: [
          '適用：雙向資料同步、共享狀態',
          '優點：響應式、型別安全、框架無關、輕量（~1KB）',
          'Vue 端用 @nanostores/vue 的 useStore',
          'Svelte 端用 onMount + subscribe（避免 $effect 迴圈）',
          '兩種方式可在同一個 Host 中共存',
        ],
      },
    ],
  },
  {
    id: 'css',
    icon: '🎨',
    title: 'CSS 隔離',
    color: '#e74c3c',
    items: [
      {
        subtitle: 'color-scheme 汙染',
        points: [
          'Vite 模板的全域 CSS 包含 color-scheme: light dark',
          '多個應用各自帶全域 CSS → 互相汙染',
          'input 等表單元素未指定背景色 → 依賴原生行為 → 在不同 Host 背景下表現不一致',
        ],
      },
      {
        subtitle: '解法',
        points: [
          '所有元件的表單元素明確指定 background-color 和 color',
          '統一所有應用的配色方案',
          '清理模板自帶的全域 CSS',
          'Vue scoped style 和 Svelte 的 style 預設都有作用域隔離，但 :global() 會洩漏',
        ],
      },
    ],
  },
  {
    id: 'typescript',
    icon: '🔧',
    title: 'TypeScript 注意事項',
    color: '#3178c6',
    items: [
      {
        subtitle: 'TS 6.0 與 DTS 插件不相容',
        points: [
          '@module-federation/dts-plugin 要求 typescript@^4.9.0 || ^5.0.0',
          'Vite 8 模板預裝 TS 6.0 不在支援範圍',
          '解法：降級到 typescript@~5.8',
        ],
      },
      {
        subtitle: 'noUnusedLocals 會導致 DTS 靜默失敗',
        points: [
          'tsconfig 的 noUnusedLocals: true 讓 vue-tsc 遇到未使用 import 就報錯',
          'DTS 插件因此靜默失敗（不產生型別，也不報錯）',
          '解法：確保 expose 的元件沒有未使用的 import + 開啟 displayErrorInTerminal',
        ],
      },
    ],
  },
]

const pitfalls = [
  { symptom: 'DTS 靜默失敗，不產生型別', cause: 'tsconfig.json 的 files: []', fix: '設 tsConfigPath: \'./tsconfig.app.json\'' },
  { symptom: '.vue expose 沒有產生型別', cause: 'DTS 插件用 tsc 解析，不認識 .vue', fix: '建立 .ts re-export wrapper' },
  { symptom: 'Failed to download @mf-types.zip', cause: 'IPv4 vs IPv6 不匹配', fix: 'consumeTypes: { family: 6 }' },
  { symptom: '下載 zip 得到 HTML', cause: 'Vite 8 SPA fallback', fix: '加自訂 middleware serve zip' },
  { symptom: 'CPU 100% 無限迴圈', cause: 'file watcher + DTS 循環觸發', fix: 'server.watch.ignored: [\'**/@mf-types/**\']' },
  { symptom: 'The $ prefix is reserved', cause: 'Svelte 5 保留字衝突', fix: 'import 時用 alias 重新命名' },
  { symptom: '$effect 無限迴圈', cause: 'subscribe callback 更新 $state', fix: '改用 onMount / onDestroy' },
  { symptom: 'IDE 找不到 remote 模組', cause: 'tsconfig 沒有 paths 映射', fix: '加 paths: { "remoteXxx/*": ["./@mf-types/..."] }' },
  { symptom: 'DTS 產生失敗但不報錯', cause: '元件有 TS 編譯錯誤', fix: '開啟 displayErrorInTerminal: true' },
  { symptom: 'TypeScript peer dependency 警告', cause: 'TS 6.0 不在支援範圍', fix: '降級到 TS 5.8' },
]
</script>

<template>
  <div class="memo-page">
    <!-- Hero -->
    <header class="memo-hero">
      <div class="hero-content">
        <h1>MFE Demo 開發筆記</h1>
        <p class="hero-desc">Module Federation + Vite 微前端架構的實戰經驗與踩坑紀錄</p>
        <div class="hero-tags">
          <span class="hero-tag">@module-federation/vite 1.14.5</span>
          <span class="hero-tag">Vue 3</span>
          <span class="hero-tag">Svelte 5</span>
          <span class="hero-tag">Vite 8</span>
          <span class="hero-tag">TypeScript 5.8</span>
          <span class="hero-tag">nanostores</span>
        </div>
      </div>
    </header>

    <!-- 主題卡片 -->
    <main class="memo-content">

      <!-- 為什麼選 MFE -->
      <section class="memo-section" :class="{ expanded: isOpen('why-mfe') }" @click="toggle('why-mfe')">
        <div class="section-header">
          <span class="section-icon">🎯</span>
          <h2>為什麼選擇 Module Federation</h2>
          <span class="expand-arrow">{{ isOpen('why-mfe') ? '▼' : '▶' }}</span>
        </div>
        <div class="section-accent" style="background-color: #ffd700"></div>
        <Transition name="slide">
          <div v-if="isOpen('why-mfe')" class="section-body" @click.stop>

            <!-- 場景說明 -->
            <div class="scenario-box">
              <h3>合作場景</h3>
              <div class="scenario-parties">
                <div class="party client">
                  <div class="party-name">互助營造</div>
                  <div class="party-desc">重寫整個工務系統，擁有核心業務邏輯與系統主體</div>
                </div>
                <div class="party-arrow">⟷</div>
                <div class="party vendor">
                  <div class="party-name">網宇資訊</div>
                  <div class="party-desc">協助處理前端頁面與額外新增功能</div>
                </div>
              </div>
              <div class="scenario-challenge">
                <strong>核心挑戰：</strong>兩個獨立組織、各自的程式碼庫、各自的部署流程、可能不同的技術棧 — 如何讓雙方的前端程式碼無縫整合？
              </div>
            </div>

            <!-- 架構角色 -->
            <div class="memo-item">
              <h3>誰是 Host、誰是 Remote？</h3>
              <div class="role-diagram">
                <div class="role-box host-role">
                  <div class="role-tag">HOST</div>
                  <div class="role-company">網宇資訊</div>
                  <div class="role-detail">
                    <ul>
                      <li>負責系統主框架（Shell）</li>
                      <li>掌控路由、佈局、導航</li>
                      <li>整合並載入客戶的 Remote 元件</li>
                      <li>管理共用依賴與版本</li>
                    </ul>
                  </div>
                </div>
                <div class="role-connector">
                  <div class="connector-line"></div>
                  <div class="connector-label">Module Federation</div>
                  <div class="connector-line"></div>
                </div>
                <div class="role-box remote-role">
                  <div class="role-tag">REMOTE</div>
                  <div class="role-company">互助營造</div>
                  <div class="role-detail">
                    <ul>
                      <li>獨立開發業務元件</li>
                      <li>獨立部署、獨立版控</li>
                      <li>暴露元件供 Host 載入</li>
                      <li>可使用自己偏好的技術棧</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <!-- 方案比較 -->
            <div class="memo-item">
              <h3>替代方案比較</h3>
              <div class="approach-table">
                <div class="approach-row approach-head">
                  <span class="approach-name">方案</span>
                  <span class="approach-desc">說明</span>
                  <span class="approach-fit">適用性</span>
                  <span class="approach-reason">在此場景的評估</span>
                </div>
                <div
                  v-for="(row, i) in approachRows"
                  :key="i"
                  class="approach-row"
                  :class="{ 'approach-selected': row.fit === 'good' }"
                >
                  <span class="approach-name">{{ row.label }}</span>
                  <span class="approach-desc">{{ row.desc }}</span>
                  <span class="approach-fit">
                    <span :class="'fit-badge fit-' + row.fit">
                      {{ row.fit === 'good' ? '最適合' : row.fit === 'mid' ? '有限制' : '不適合' }}
                    </span>
                  </span>
                  <span class="approach-reason">{{ row.reason }}</span>
                </div>
              </div>
            </div>

            <!-- 架構模式 -->
            <div class="memo-item">
              <h3>我們的架構：Runtime Shell + Remote Plugin</h3>
              <ul>
                <li>這個模式的概念是：<strong>Shell（殼）</strong>負責應用的框架、路由、佈局，<strong>Plugin（插件）</strong>是各業務功能模組，在執行時被動態載入</li>
                <li>與傳統 Plugin 架構的差異：傳統 Plugin 在 build time 打包進 Shell，必須用同一個框架、一起部署。Module Federation 的 Plugin 是 <strong>runtime 動態載入</strong>，可以獨立開發、獨立部署、甚至用不同框架</li>
                <li>在我們的場景中：網宇（Shell）掌控應用主體，互助（Plugin）提供業務元件，透過 Module Federation 在使用者的瀏覽器中即時組合</li>
              </ul>
            </div>

            <!-- 誰在用 -->
            <div class="memo-item">
              <h3>誰在用 Shell + Plugin 架構？</h3>
              <div class="case-study-grid">
                <div class="case-study">
                  <div class="case-logo">Netflix</div>
                  <div class="case-tag mf-tag">Module Federation</div>
                  <div class="case-desc">內部框架 <strong>Lattice</strong> 使用 Module Federation，各功能團隊獨立開發 federated modules，透過 metadata 驅動的 plugin 註冊機制組合</div>
                </div>
                <div class="case-study">
                  <div class="case-logo">Walmart</div>
                  <div class="case-tag mf-tag">Module Federation</div>
                  <div class="case-desc">電商主站使用 Webpack 5 Module Federation，各子應用由不同團隊獨立開發並發布到內部 registry</div>
                </div>
                <div class="case-study">
                  <div class="case-logo">Azure Portal</div>
                  <div class="case-tag shell-tag">Shell + Extension</div>
                  <div class="case-desc">最經典的範例 — Shell 負責導航與框架，<strong>數百個團隊</strong>各自開發 Extension（Blades），獨立部署、獨立選擇發布節奏</div>
                </div>
                <div class="case-study">
                  <div class="case-logo">Shopify</div>
                  <div class="case-tag shell-tag">Shell + App Bridge</div>
                  <div class="case-desc">數十萬第三方開發者透過 App Bridge 在 Shopify Admin 內嵌入自己的應用，Shell 負責 UI 框架與通訊</div>
                </div>
                <div class="case-study">
                  <div class="case-logo">IKEA</div>
                  <div class="case-tag shell-tag">Micro-Frontend</div>
                  <div class="case-desc">50+ 個團隊為 48 個國家開發功能模組，各團隊可用不同技術獨立部署。結果：開發時間減少 50%，頁面載入時間減少 75%</div>
                </div>
                <div class="case-study">
                  <div class="case-logo">SAP</div>
                  <div class="case-tag shell-tag">Luigi Framework</div>
                  <div class="case-desc">開源的企業級 Shell + Plugin 框架，Shell 使用 Svelte 開發，Plugin 可用 React、Angular、Vue 等任意技術</div>
                </div>
              </div>
            </div>

            <!-- MFE 甜蜜點 -->
            <div class="memo-item">
              <h3>Module Federation 的甜蜜點</h3>
              <ul>
                <li><strong>跨組織協作</strong> — 雙方各自維護自己的 repo，不需要共享程式碼庫的存取權限</li>
                <li><strong>獨立部署</strong> — 互助營造更新元件後，網宇的 Host 不需要重新打包，Runtime 自動載入最新版本</li>
                <li><strong>技術棧自由</strong> — 互助可以用 Svelte、React 或任何框架，不受網宇的 Vue 技術棧限制</li>
                <li><strong>漸進式整合</strong> — 不需要一次全部遷移，可以逐步將頁面模組化</li>
                <li><strong>清晰的邊界</strong> — expose / remote 的契約明確定義了雙方的整合介面</li>
              </ul>
            </div>

            <!-- 常見質疑 -->
            <div class="memo-item">
              <h3>常見質疑與回應</h3>
              <div class="qa-list">
                <div class="qa-item">
                  <div class="qa-q">「MFE 太複雜了，是不是 over-engineering？」</div>
                  <div class="qa-a">MFE 在同一個團隊內部確實可能 over-engineering（Monorepo 更簡單）。但在跨組織的場景下，它解決的是「如何讓兩個獨立團隊的前端程式碼在 runtime 無縫整合」這個核心問題 — 沒有更簡單的替代方案。</div>
                </div>
                <div class="qa-item">
                  <div class="qa-q">「共用依賴的版本管理會不會很麻煩？」</div>
                  <div class="qa-a">Module Federation 的 shared singleton 機制會自動協調版本。只要雙方約定主要框架的版本範圍（例如 Vue ^3.5），runtime 會選擇相容的版本載入，不需要手動管理。</div>
                </div>
                <div class="qa-item">
                  <div class="qa-q">「如果 Remote 掛了，Host 會不會整個壞掉？」</div>
                  <div class="qa-a">不會。使用 Vue 的 Suspense + 錯誤邊界，可以優雅降級。Remote 載入失敗時顯示 fallback UI，不影響 Host 和其他 Remote 的正常運作。</div>
                </div>
              </div>
            </div>

          </div>
        </Transition>
      </section>

      <!-- 跨團隊合作注意事項（從 sections 中單獨渲染，排第二） -->
      <section
        class="memo-section"
        :class="{ expanded: isOpen('collaboration') }"
        @click="toggle('collaboration')"
      >
        <div class="section-header">
          <span class="section-icon">{{ sections.find(s => s.id === 'collaboration')!.icon }}</span>
          <h2>{{ sections.find(s => s.id === 'collaboration')!.title }}</h2>
          <span class="section-count">{{ sections.find(s => s.id === 'collaboration')!.items.length }} 項</span>
          <span class="expand-arrow">{{ isOpen('collaboration') ? '▼' : '▶' }}</span>
        </div>
        <div class="section-accent" :style="{ backgroundColor: sections.find(s => s.id === 'collaboration')!.color }"></div>
        <Transition name="slide">
          <div v-if="isOpen('collaboration')" class="section-body" @click.stop>
            <div
              v-for="(item, i) in sections.find(s => s.id === 'collaboration')!.items"
              :key="i"
              class="memo-item"
            >
              <h3>{{ item.subtitle }}</h3>
              <ul>
                <li v-for="(point, j) in item.points" :key="j">{{ point }}</li>
              </ul>
            </div>
          </div>
        </Transition>
      </section>

      <!-- 技術選型比較表 -->
      <section class="comparison-section memo-section" :class="{ expanded: isOpen('tech-choice') }" @click="toggle('tech-choice')">
        <div class="section-header">
          <span class="section-icon">🔍</span>
          <h2>技術選型</h2>
          <span class="expand-arrow">{{ isOpen('tech-choice') ? '▼' : '▶' }}</span>
        </div>
        <div class="section-accent" style="background-color: #42b983"></div>
        <Transition name="slide">
          <div v-if="isOpen('tech-choice')" class="section-body" @click.stop>
            <div class="comparison-table-wrap">
              <table class="comparison-table">
                <thead>
                  <tr>
                    <th class="col-label"></th>
                    <th class="col-reject">
                      <div class="pkg-name">@originjs/vite-plugin-federation</div>
                    </th>
                    <th class="col-chosen">
                      <div class="chosen-badge">SELECTED</div>
                      <div class="pkg-name">@module-federation/vite</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, i) in comparisonRows" :key="i">
                    <td class="col-label">{{ row.label }}</td>
                    <td class="col-reject">{{ row.originjs }}</td>
                    <td class="col-chosen">{{ row.mf }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </Transition>
      </section>

      <!-- 其他主題（排除 collaboration，已在上方單獨渲染） -->
      <section
        v-for="section in sections.filter(s => s.id !== 'collaboration')"
        :key="section.id"
        class="memo-section"
        :class="{ expanded: isOpen(section.id) }"
        @click="toggle(section.id)"
      >
        <div class="section-header">
          <span class="section-icon">{{ section.icon }}</span>
          <h2>{{ section.title }}</h2>
          <span class="section-count">{{ section.items.length }} 項</span>
          <span class="expand-arrow">{{ isOpen(section.id) ? '▼' : '▶' }}</span>
        </div>
        <div class="section-accent" :style="{ backgroundColor: section.color }"></div>

        <Transition name="slide">
          <div v-if="isOpen(section.id)" class="section-body">
            <div
              v-for="(item, i) in section.items"
              :key="i"
              class="memo-item"
            >
              <h3>{{ item.subtitle }}</h3>
              <ul>
                <li v-for="(point, j) in item.points" :key="j">{{ point }}</li>
              </ul>
            </div>
          </div>
        </Transition>
      </section>

      <!-- 踩坑速查表 -->
      <section class="pitfall-section memo-section" :class="{ expanded: isOpen('pitfalls') }" @click="toggle('pitfalls')">
        <div class="section-header">
          <span class="section-icon">⚡</span>
          <h2>踩坑速查表</h2>
          <span class="section-count">{{ pitfalls.length }} 項</span>
          <span class="expand-arrow">{{ isOpen('pitfalls') ? '▼' : '▶' }}</span>
        </div>
        <div class="section-accent" style="background-color: #e74c3c"></div>
        <Transition name="slide">
          <div v-if="isOpen('pitfalls')" class="section-body" @click.stop>
            <div class="pitfall-table">
              <div class="pitfall-row pitfall-head">
                <span class="col-symptom">現象</span>
                <span class="col-cause">原因</span>
                <span class="col-fix">解法</span>
              </div>
              <div
                v-for="(p, i) in pitfalls"
                :key="i"
                class="pitfall-row"
              >
                <span class="col-symptom">{{ p.symptom }}</span>
                <span class="col-cause">{{ p.cause }}</span>
                <span class="col-fix">{{ p.fix }}</span>
              </div>
            </div>
          </div>
        </Transition>
      </section>
    </main>
  </div>
</template>

<style scoped>
.memo-page {
  min-height: 100vh;
}

/* Hero */
.memo-hero {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  padding: 60px 24px;
  border-bottom: 2px solid #ffd700;
}

.hero-content {
  max-width: 900px;
  margin: 0 auto;
}

.hero-content h1 {
  font-size: 2.6em;
  color: #ffd700;
  margin-bottom: 12px;
  letter-spacing: -0.5px;
  font-weight: 800;
}

.hero-desc {
  font-size: 1.15em;
  color: #9ca3af;
  margin-bottom: 24px;
  line-height: 1.6;
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hero-tag {
  padding: 4px 14px;
  border-radius: 20px;
  font-size: 0.78em;
  font-weight: 600;
  background: rgba(255, 215, 0, 0.1);
  color: #ffd700;
  border: 1px solid rgba(255, 215, 0, 0.3);
}

/* 主題卡片 */
.memo-content {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 24px 60px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.memo-section {
  background: #1e1e2e;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  border: 1px solid #2e2e3e;
  transition: border-color 0.2s, box-shadow 0.2s;
  position: relative;
}

.memo-section:hover {
  border-color: #4a4a5a;
}

.memo-section.expanded {
  border-color: #5a5a6a;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px;
}

.section-icon {
  font-size: 1.4em;
}

.section-header h2 {
  flex: 1;
  font-size: 1.25em;
  font-weight: 700;
  color: #e0e0e0;
  margin: 0;
}

.section-count {
  font-size: 0.75em;
  color: #a0a0a0;
  background: #2a2a3a;
  padding: 2px 10px;
  border-radius: 10px;
}

.expand-arrow {
  font-size: 0.7em;
  color: #666;
  transition: transform 0.2s;
}

.section-accent {
  height: 2px;
  opacity: 0.6;
}

/* 展開內容 */
.section-body {
  padding: 0 24px 24px;
  text-align: left;
}

.memo-item {
  margin-top: 20px;
}

.memo-item h3 {
  font-size: 1em;
  color: #ffd700;
  margin-bottom: 10px;
  font-weight: 600;
  padding-left: 2px;
  border-left: 3px solid #ffd700;
  padding-left: 10px;
}

.memo-item ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.memo-item li {
  position: relative;
  padding: 6px 0 6px 20px;
  font-size: 0.85em;
  color: #c8c8c8;
  line-height: 1.7;
}

.memo-item li::before {
  content: '→';
  position: absolute;
  left: 0;
  color: #555;
}

/* 動畫 */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
  max-height: 1000px;
  overflow: hidden;
}

.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
  padding-top: 0;
  padding-bottom: 0;
}

/* 案例卡片 */
.case-study-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
}

.case-study {
  padding: 16px;
  background: #16171d;
  border-radius: 8px;
  border: 1px solid #2e2e3e;
}

.case-logo {
  font-size: 1.1em;
  font-weight: 800;
  color: #e0e0e0;
  margin-bottom: 6px;
}

.case-tag {
  display: inline-block;
  font-size: 0.65em;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  margin-bottom: 10px;
  letter-spacing: 0.5px;
}

.mf-tag {
  background: rgba(66, 185, 131, 0.2);
  color: #42b983;
}

.shell-tag {
  background: rgba(52, 152, 219, 0.2);
  color: #5dade2;
}

.case-desc {
  font-size: 0.82em;
  color: #b8b8b8;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .case-study-grid {
    grid-template-columns: 1fr;
  }
}

/* 場景說明 */
.scenario-box {
  margin-top: 20px;
  padding: 24px;
  background: #16171d;
  border-radius: 10px;
  border: 1px solid #2e2e3e;
}

.scenario-box h3 {
  font-size: 1em;
  color: #ffd700;
  margin-bottom: 20px;
  border-left: 3px solid #ffd700;
  padding-left: 10px;
}

.scenario-parties {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.party {
  flex: 1;
  padding: 16px;
  border-radius: 10px;
  border: 1px solid #2e2e3e;
}

.party.client {
  border-color: rgba(255, 107, 53, 0.4);
  background: rgba(255, 107, 53, 0.05);
}

.party.vendor {
  border-color: rgba(66, 185, 131, 0.4);
  background: rgba(66, 185, 131, 0.05);
}

.party-role {
  font-size: 0.7em;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #a0a0a0;
  margin-bottom: 4px;
  font-weight: 700;
}

.party-name {
  font-size: 1.2em;
  font-weight: 700;
  margin-bottom: 8px;
}

.client .party-name { color: #ff6b35; }
.vendor .party-name { color: #42b983; }

.party-desc {
  font-size: 0.82em;
  color: #b8b8b8;
  line-height: 1.5;
}

.party-arrow {
  font-size: 1.5em;
  color: #555;
  flex-shrink: 0;
}

.scenario-challenge {
  font-size: 0.88em;
  color: #c8c8c8;
  line-height: 1.7;
  padding: 14px 16px;
  background: rgba(255, 215, 0, 0.05);
  border-left: 3px solid #ffd700;
  border-radius: 4px;
}

/* 架構角色圖 */
.role-diagram {
  display: flex;
  align-items: stretch;
  gap: 16px;
  margin-top: 12px;
}

.role-box {
  flex: 1;
  padding: 20px;
  border-radius: 10px;
  border: 2px solid #2e2e3e;
}

.host-role {
  border-color: rgba(66, 185, 131, 0.5);
  background: rgba(66, 185, 131, 0.05);
}

.remote-role {
  border-color: rgba(255, 107, 53, 0.5);
  background: rgba(255, 107, 53, 0.05);
}

.role-tag {
  display: inline-block;
  font-size: 0.65em;
  font-weight: 800;
  letter-spacing: 2px;
  padding: 3px 12px;
  border-radius: 4px;
  margin-bottom: 8px;
}

.host-role .role-tag {
  background: #42b983;
  color: white;
}

.remote-role .role-tag {
  background: #ff6b35;
  color: white;
}

.role-company {
  font-size: 1.1em;
  font-weight: 700;
  margin-bottom: 12px;
  color: #e0e0e0;
}

.role-detail ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.role-detail li {
  font-size: 0.82em;
  color: #b8b8b8;
  padding: 4px 0;
  line-height: 1.5;
}

.role-detail li::before {
  content: '→ ';
  color: #555;
}

.role-connector {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-shrink: 0;
  padding: 0 4px;
}

.connector-line {
  width: 2px;
  flex: 1;
  min-height: 20px;
  background: linear-gradient(180deg, #42b983, #ff6b35);
  opacity: 0.4;
}

.connector-label {
  font-size: 0.6em;
  color: #a0a0a0;
  writing-mode: vertical-lr;
  text-orientation: mixed;
  letter-spacing: 1px;
  white-space: nowrap;
}

/* 方案比較表 */
.approach-table {
  margin-top: 12px;
  border: 1px solid #2e2e3e;
  border-radius: 8px;
  overflow: hidden;
}

.approach-row {
  display: grid;
  grid-template-columns: 120px 1fr 80px 1.5fr;
  border-bottom: 1px solid #2a2a3a;
}

.approach-row:last-child {
  border-bottom: none;
}

.approach-head {
  background: #252535;
}

.approach-head span {
  font-weight: 700;
  color: #e0e0e0;
  font-size: 0.8em;
}

.approach-row span {
  padding: 12px 14px;
  font-size: 0.82em;
  color: #b8b8b8;
  line-height: 1.5;
}

.approach-row .approach-name {
  font-weight: 600;
  color: #c8c8c8;
}

.approach-selected {
  background: rgba(66, 185, 131, 0.06);
}

.approach-selected .approach-name {
  color: #42b983 !important;
}

.approach-selected .approach-reason {
  color: #e0e0e0 !important;
}

.fit-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.85em;
  font-weight: 600;
  white-space: nowrap;
}

.fit-good {
  background: rgba(66, 185, 131, 0.2);
  color: #42b983;
}

.fit-mid {
  background: rgba(255, 215, 0, 0.15);
  color: #ffd700;
}

.fit-bad {
  background: rgba(231, 76, 60, 0.15);
  color: #e74c3c;
}

.approach-row:not(.approach-head):hover {
  background: rgba(255, 255, 255, 0.02);
}

/* QA */
.qa-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 12px;
}

.qa-item {
  padding: 16px;
  background: #16171d;
  border-radius: 8px;
  border: 1px solid #2e2e3e;
}

.qa-q {
  font-size: 0.9em;
  font-weight: 600;
  color: #e0e0e0;
  margin-bottom: 10px;
}

.qa-q::before {
  content: 'Q. ';
  color: #ffd700;
  font-weight: 700;
}

.qa-a {
  font-size: 0.84em;
  color: #b8b8b8;
  line-height: 1.7;
  padding-left: 4px;
}

/* 技術選型比較表 */
.comparison-table-wrap {
  overflow-x: auto;
}

.comparison-table {
  width: 100%;
  border-collapse: collapse;
}

.comparison-table th,
.comparison-table td {
  padding: 14px 18px;
  text-align: left;
  font-size: 0.85em;
  border-bottom: 1px solid #2a2a3a;
}

.comparison-table thead th {
  background: #252535;
  vertical-align: bottom;
  padding-bottom: 16px;
}

.comparison-table th.col-label {
  width: 140px;
}

.comparison-table .col-label {
  color: #b8b8b8;
  font-weight: 600;
  white-space: nowrap;
}

.comparison-table .col-reject {
  color: #777;
  background: rgba(0, 0, 0, 0.1);
}

.comparison-table .col-chosen {
  color: #e0e0e0;
  background: rgba(66, 185, 131, 0.05);
  border-left: 2px solid rgba(66, 185, 131, 0.3);
}

.comparison-table thead .col-chosen {
  border-left: 2px solid #42b983;
}

.pkg-name {
  font-weight: 700;
  font-size: 0.95em;
  word-break: break-all;
}

.col-reject .pkg-name {
  color: #a0a0a0;
}

.col-chosen .pkg-name {
  color: #42b983;
}

.chosen-badge {
  display: inline-block;
  background: #42b983;
  color: white;
  font-size: 0.65em;
  font-weight: 800;
  padding: 2px 10px;
  border-radius: 4px;
  letter-spacing: 1.5px;
  margin-bottom: 6px;
}

.comparison-table tbody tr:hover {
  background: rgba(255, 255, 255, 0.02);
}

.comparison-table tbody tr:last-child td {
  border-bottom: none;
}

/* 踩坑速查表 */
.pitfall-table {
  overflow-x: auto;
}

.pitfall-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1.2fr;
  gap: 1px;
  border-bottom: 1px solid #2a2a3a;
}

.pitfall-row:last-child {
  border-bottom: none;
}

.pitfall-head {
  background: #252535;
}

.pitfall-head span {
  font-weight: 700;
  color: #e0e0e0;
  font-size: 0.85em;
}

.pitfall-row span {
  padding: 14px 16px;
  font-size: 0.82em;
  color: #c8c8c8;
  line-height: 1.5;
}

.col-symptom {
  color: #e74c3c !important;
}

.pitfall-head .col-symptom {
  color: #e0e0e0 !important;
}

.col-fix {
  color: #42b983 !important;
}

.pitfall-head .col-fix {
  color: #e0e0e0 !important;
}

.pitfall-row:not(.pitfall-head):hover {
  background: #252535;
}

@media (max-width: 768px) {
  .memo-hero {
    padding: 40px 16px;
  }

  .hero-content h1 {
    font-size: 1.8em;
  }

  .memo-content {
    padding: 16px 12px 40px;
  }

  .pitfall-row {
    grid-template-columns: 1fr;
  }

  .pitfall-head {
    display: none;
  }

  .pitfall-row span {
    padding: 8px 16px;
  }

  .pitfall-row span:first-child {
    padding-top: 14px;
  }

  .pitfall-row span:last-child {
    padding-bottom: 14px;
  }

  .scenario-parties {
    flex-direction: column;
  }

  .party-arrow {
    transform: rotate(90deg);
  }

  .role-diagram {
    flex-direction: column;
  }

  .connector-label {
    writing-mode: horizontal-tb;
  }

  .connector-line {
    width: 100%;
    height: 2px;
    min-height: unset;
  }

  .role-connector {
    flex-direction: row;
  }

  .approach-row {
    grid-template-columns: 1fr;
  }

  .approach-head {
    display: none;
  }
}
</style>
