<template>
  <div class="demo-section">
    <div class="demo-title">
      <span class="demo-number">Architecture</span>
      <h2>Module Federation 架構總覽</h2>
      <p>Host 在 runtime 動態載入兩個 Remote 的元件，各自獨立開發、獨立部署、可使用不同框架</p>
    </div>
  </div>
  <div class="arch-section">
    <div class="arch-host">
      <div class="arch-host-header">
        <span class="arch-tag runtime-tag">RUNTIME</span>
        <span class="arch-tag host-tag">HOST</span>
        <span class="arch-name">Vue 3</span>
        <span class="arch-port">localhost:5003</span>
        <span class="arch-status online"></span>
      </div>

      <div class="arch-comm-group-title">Runtime 模組載入</div>
      <div class="arch-remotes">
        <div class="arch-remote vue-remote">
          <div class="arch-remote-header">
            <span class="arch-tag remote-tag">REMOTE A</span>
            <span class="arch-name">Vue 3</span>
            <span class="arch-port">:5001</span>
            <span class="arch-status online"></span>
          </div>
          <div class="arch-exposes">
            <div class="arch-expose-title">Exposes</div>
            <span class="arch-module">TaskList</span>
            <span class="arch-module">StatusCard</span>
            <span class="arch-module">NanoCounter</span>
            <span class="arch-module store-module">SharedStore — $count, $messages</span>
          </div>
        </div>

        <div class="arch-connectors">
          <div class="arch-connector-line"></div>
          <div class="arch-shared-box">
            <div class="arch-shared-title">Shared Dependencies</div>
            <span class="arch-shared-dep">vue</span>
            <span class="arch-shared-dep">nanostores</span>
          </div>
          <div class="arch-connector-line"></div>
        </div>

        <div class="arch-remote svelte-remote">
          <div class="arch-remote-header">
            <span class="arch-tag remote-tag">REMOTE B</span>
            <span class="arch-name">Svelte 5</span>
            <span class="arch-port">:5002</span>
            <span class="arch-status online"></span>
          </div>
          <div class="arch-exposes">
            <div class="arch-expose-title">Exposes</div>
            <span class="arch-module">TeamMembers</span>
            <span class="arch-module">NanoCounter</span>
          </div>
          <div class="arch-dependency">
            <span class="arch-dep-icon">⚠</span>
            <span class="arch-dep-text">NanoCounter 依賴 Remote A 的 SharedStore</span>
          </div>
        </div>
      </div>

      <div class="arch-comm-section">
        <div class="arch-comm-group-title">Runtime 通訊</div>
        <div class="arch-comm">
          <div class="arch-comm-item">
            <span class="arch-comm-arrow">⇄</span>
            <span class="arch-comm-label">CustomEvent</span>
            <span class="arch-comm-desc">task-updated, member-updated</span>
          </div>
          <div class="arch-comm-item">
            <span class="arch-comm-arrow">⇄</span>
            <span class="arch-comm-label nano-color">nanostores</span>
            <span class="arch-comm-desc">$count, $messages</span>
          </div>
        </div>
      </div>
    </div>

    <div class="arch-dts-section">
      <div class="arch-dts-header">
        <span class="arch-tag dts-tag">DEV TIME</span>
        <span class="arch-dts-title">DTS 型別同步</span>
        <span class="arch-dts-full">.d.ts — TypeScript Declaration Files</span>
      </div>
      <div class="arch-dts-flows">
        <div class="arch-dts-flow">
          <div class="arch-dts-node remote-a-node">
            <span class="arch-dts-label">Remote A</span>
            <span class="arch-dts-action">generateTypes</span>
          </div>
          <div class="arch-dts-arrow">→</div>
          <div class="arch-dts-node zip-node">
            <span class="arch-dts-label">@mf-types.zip</span>
          </div>
          <div class="arch-dts-arrow">→</div>
          <div class="arch-dts-node host-node">
            <span class="arch-dts-label">Host</span>
            <span class="arch-dts-action">consumeTypes</span>
          </div>
        </div>
        <div class="arch-dts-flow">
          <div class="arch-dts-node remote-b-node">
            <span class="arch-dts-label">Remote B</span>
            <span class="arch-dts-action">generateTypes</span>
          </div>
          <div class="arch-dts-arrow">→</div>
          <div class="arch-dts-node zip-node">
            <span class="arch-dts-label">@mf-types.zip</span>
          </div>
          <div class="arch-dts-arrow">→</div>
          <div class="arch-dts-node host-node">
            <span class="arch-dts-label">Host</span>
            <span class="arch-dts-action">consumeTypes</span>
          </div>
        </div>
      </div>
      <div class="arch-dts-result">Remote 修改元件介面後，Host 的 IDE 自動更新型別提示，不相容的變更立即報錯</div>
    </div>
  </div>
</template>
