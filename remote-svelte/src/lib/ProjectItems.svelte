<script lang="ts">
  interface Props {
    permissions?: string[]
  }

  let { permissions = [] }: Props = $props()

  function hasPermission(perm: string) {
    return permissions.includes(perm)
  }

  const items = [
    { id: 1, name: '基礎開挖工程', contractor: '大力土木', cost: 4200000, progress: 100, status: '已完工', approved: true },
    { id: 2, name: '結構體鋼筋綁紮', contractor: '鑫盛鋼構', cost: 8500000, progress: 75, status: '施工中', approved: true },
    { id: 3, name: '模板組立工程', contractor: '建和工程', cost: 3100000, progress: 60, status: '施工中', approved: false },
    { id: 4, name: '混凝土澆置', contractor: '國產建材', cost: 6700000, progress: 30, status: '待施工', approved: false },
    { id: 5, name: '水電管線配置', contractor: '永昌水電', cost: 2800000, progress: 0, status: '規劃中', approved: false },
    { id: 6, name: '外牆防水工程', contractor: '三和防水', cost: 1900000, progress: 0, status: '規劃中', approved: false },
  ]

  function formatCost(cost: number) {
    return new Intl.NumberFormat('zh-TW').format(cost)
  }

  function statusClass(status: string) {
    if (status === '已完工') return 'done'
    if (status === '施工中') return 'active'
    if (status === '待施工') return 'pending'
    return 'planning'
  }
</script>

<div class="project-items">
  <h3>工程項目清單</h3>

  {#if !hasPermission('edit') && !hasPermission('review')}
    <p class="role-hint">一般使用者：僅顯示基本資訊</p>
  {:else if hasPermission('review') && !hasPermission('edit')}
    <p class="role-hint">審核員：可查看審核狀態</p>
  {:else}
    <p class="role-hint">管理員：完整資訊含費用與承攬廠商</p>
  {/if}

  <div class="items-table">
    <div class="table-head">
      <span class="col-name">工程名稱</span>
      <span class="col-progress">進度</span>
      <span class="col-status">狀態</span>
      {#if hasPermission('edit')}
        <span class="col-contractor">承攬廠商</span>
        <span class="col-cost">合約金額</span>
      {/if}
      {#if hasPermission('review')}
        <span class="col-approved">審核</span>
      {/if}
    </div>

    {#each items as item (item.id)}
      <div class="table-row">
        <span class="col-name">{item.name}</span>
        <span class="col-progress">
          <div class="mini-progress">
            <div class="mini-fill" style="width: {item.progress}%"></div>
          </div>
          <span class="progress-text">{item.progress}%</span>
        </span>
        <span class="col-status">
          <span class="status-badge {statusClass(item.status)}">{item.status}</span>
        </span>
        {#if hasPermission('edit')}
          <span class="col-contractor">{item.contractor}</span>
          <span class="col-cost">${formatCost(item.cost)}</span>
        {/if}
        {#if hasPermission('review')}
          <span class="col-approved">
            {#if item.approved}
              <span class="approved-yes">已核准</span>
            {:else}
              <button class="approve-btn">待審核</button>
            {/if}
          </span>
        {/if}
      </div>
    {/each}
  </div>

  {#if hasPermission('edit')}
    <div class="total-row">
      <span class="total-label">合約總金額</span>
      <span class="total-value">${formatCost(items.reduce((sum, i) => sum + i.cost, 0))}</span>
    </div>
  {/if}
</div>

<style>
  .project-items {
    font-family: system-ui, sans-serif;
    color: #e0e0e0;
  }

  h3 {
    margin: 0 0 6px;
    font-size: 1.05em;
    color: #e0e0e0;
  }

  .role-hint {
    font-size: 0.8em;
    color: #a0a0a0;
    margin-bottom: 16px;
    padding: 6px 12px;
    background: rgba(255, 215, 0, 0.08);
    border-left: 3px solid #ffd700;
    border-radius: 4px;
  }

  .items-table {
    border: 1px solid #2e2e3e;
    border-radius: 8px;
    overflow: hidden;
  }

  .table-head {
    display: flex;
    background: #252535;
    padding: 10px 14px;
    gap: 8px;
  }

  .table-head span {
    font-size: 0.78em;
    font-weight: 700;
    color: #a0a0a0;
  }

  .table-row {
    display: flex;
    padding: 12px 14px;
    gap: 8px;
    border-bottom: 1px solid #2a2a3a;
    align-items: center;
  }

  .table-row:last-child {
    border-bottom: none;
  }

  .table-row:hover {
    background: rgba(255, 255, 255, 0.02);
  }

  .col-name {
    flex: 2;
    font-size: 0.85em;
    color: #c8c8c8;
  }

  .col-progress {
    flex: 1.2;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .mini-progress {
    flex: 1;
    height: 6px;
    background: #2a2a3a;
    border-radius: 3px;
    overflow: hidden;
  }

  .mini-fill {
    height: 100%;
    background: linear-gradient(90deg, #9c27b0, #ce93d8);
    border-radius: 3px;
  }

  .progress-text {
    font-size: 0.75em;
    color: #a0a0a0;
    min-width: 32px;
    text-align: right;
  }

  .col-status {
    flex: 0.8;
  }

  .status-badge {
    font-size: 0.72em;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 4px;
  }

  .status-badge.done {
    background: rgba(66, 185, 131, 0.15);
    color: #42b983;
  }

  .status-badge.active {
    background: rgba(52, 152, 219, 0.15);
    color: #5dade2;
  }

  .status-badge.pending {
    background: rgba(243, 156, 18, 0.15);
    color: #f39c12;
  }

  .status-badge.planning {
    background: rgba(160, 160, 160, 0.15);
    color: #a0a0a0;
  }

  .col-contractor {
    flex: 1;
    font-size: 0.82em;
    color: #b8b8b8;
  }

  .col-cost {
    flex: 1;
    font-size: 0.82em;
    color: #ffd700;
    font-family: monospace;
    text-align: right;
  }

  .col-approved {
    flex: 0.7;
    text-align: center;
  }

  .approved-yes {
    font-size: 0.75em;
    color: #42b983;
    font-weight: 600;
  }

  .approve-btn {
    font-size: 0.72em;
    padding: 3px 10px;
    background: rgba(243, 156, 18, 0.15);
    color: #f39c12;
    border: 1px solid rgba(243, 156, 18, 0.3);
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
  }

  .approve-btn:hover {
    background: rgba(243, 156, 18, 0.25);
  }

  .total-row {
    display: flex;
    justify-content: space-between;
    padding: 12px 0;
    margin-top: 12px;
    border-top: 2px solid #2e2e3e;
  }

  .total-label {
    font-size: 0.9em;
    font-weight: 700;
    color: #a0a0a0;
  }

  .total-value {
    font-size: 1.1em;
    font-weight: 700;
    color: #ffd700;
    font-family: monospace;
  }
</style>
