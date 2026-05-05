<script lang="ts">
  interface Member {
    id: number
    name: string
    role: string
    online: boolean
  }

  let members: Member[] = $state([
    { id: 1, name: 'Alice', role: '前端工程師', online: true },
    { id: 2, name: 'Bob', role: '後端工程師', online: false },
    { id: 3, name: 'Carol', role: 'UI 設計師', online: true },
    { id: 4, name: 'Dave', role: '專案經理', online: false },
  ])

  let onlineCount = $derived(members.filter((m) => m.online).length)

  function toggleStatus(id: number) {
    const member = members.find((m) => m.id === id)
    if (member) {
      member.online = !member.online
    }
    // 跨應用通訊：上線人數變化時通知 Host
    window.dispatchEvent(
      new CustomEvent('mfe:member-updated', {
        detail: { onlineCount: members.filter((m) => m.online).length },
      })
    )
  }

  // 初始通知
  $effect(() => {
    window.dispatchEvent(
      new CustomEvent('mfe:member-updated', {
        detail: { onlineCount },
      })
    )
  })
</script>

<div class="team-members">
  <h3>👥 團隊成員 <span class="badge">{onlineCount}/{members.length} 上線</span></h3>

  <div class="member-grid">
    {#each members as member (member.id)}
      <div class="member-card" class:offline={!member.online}>
        <div class="avatar">{member.name[0]}</div>
        <div class="info">
          <div class="name">{member.name}</div>
          <div class="role">{member.role}</div>
        </div>
        <button
          class="status-btn"
          class:online={member.online}
          onclick={() => toggleStatus(member.id)}
        >
          {member.online ? '🟢 上線' : '⚫ 離線'}
        </button>
      </div>
    {/each}
  </div>
</div>

<style>
  .team-members {
    font-family: system-ui, sans-serif;
    color: var(--mfe-text, #e0e0e0);
  }

  h3 {
    margin: 0 0 12px;
    color: var(--mfe-text, #e0e0e0);
  }

  .badge {
    background: #9c27b0;
    color: white;
    border-radius: 12px;
    padding: 2px 10px;
    font-size: 0.8em;
    margin-left: 6px;
  }

  .member-grid {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .member-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border: 1px solid var(--mfe-border, #2e2e3e);
    border-radius: 8px;
    transition: opacity 0.2s;
  }

  .member-card.offline {
    opacity: 0.6;
  }

  .avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #9c27b0;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    font-size: 18px;
    flex-shrink: 0;
  }

  .info {
    flex: 1;
  }

  .name {
    font-weight: 600;
    color: var(--mfe-text, #e0e0e0);
  }

  .role {
    font-size: 0.85em;
    color: var(--mfe-text-secondary, #888);
  }

  .status-btn {
    padding: 6px 12px;
    border: 1px solid var(--mfe-input-border, #3a3a4a);
    border-radius: 6px;
    background: var(--mfe-input-bg, #2a2a3a);
    color: var(--mfe-text, #e0e0e0);
    cursor: pointer;
    font-size: 13px;
    white-space: nowrap;
  }

  .status-btn:hover {
    background: var(--mfe-input-border, #3a3a4a);
  }

  .status-btn.online {
    border-color: #4caf50;
  }
</style>
