<script lang="ts">
  import TeamMembers from './lib/TeamMembers.svelte'
</script>

<div class="app">
  <header>
    <h2>Remote Svelte — 獨立運行模式</h2>
  </header>
  <main>
    <TeamMembers />
  </main>
</div>

<style>
  :global(body) {
    margin: 0;
    font-family: system-ui, sans-serif;
  }

  .app {
    max-width: 600px;
    margin: 0 auto;
    padding: 24px;
  }

  header h2 {
    color: #9c27b0;
    border-bottom: 2px solid #9c27b0;
    padding-bottom: 8px;
  }
</style>
