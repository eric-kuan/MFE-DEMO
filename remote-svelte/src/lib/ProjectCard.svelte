<script lang="ts">
  interface Props {
    permissions?: string[]
    onNavigate?: (req: { path: string }) => void
  }

  let { permissions = [], onNavigate }: Props = $props()

  const project = {
    name: '新北市三重區汙水下水道系統工程',
    code: 'PRJ-2026-0087',
    status: '規劃中',
    progress: 25,
    manager: '林美玲',
    contractor: '互助營造',
    startDate: '2026-01-10',
    endDate: '2028-12-31',
  }

  function hasPermission(perm: string) {
    return permissions.includes(perm)
  }

  function handleViewDetail() {
    onNavigate?.({ path: '/svelte/project' })
  }
</script>

<div class="project-card">
  <div class="project-header">
    <div class="project-status" class:planning={project.status === '規劃中'}>
      {project.status}
    </div>
    <div class="project-code">{project.code}</div>
  </div>

  <h3 class="project-name">{project.name}</h3>

  <div class="project-progress">
    <div class="progress-label">
      <span>工程進度</span>
      <span class="progress-value">{project.progress}%</span>
    </div>
    <div class="progress-bar">
      <div class="progress-fill" style="width: {project.progress}%"></div>
    </div>
  </div>

  <div class="project-info">
    <div class="info-row">
      <span class="info-label">專案經理</span>
      <span class="info-value">{project.manager}</span>
    </div>
    <div class="info-row">
      <span class="info-label">承攬廠商</span>
      <span class="info-value">{project.contractor}</span>
    </div>
    <div class="info-row">
      <span class="info-label">工期</span>
      <span class="info-value">{project.startDate} ~ {project.endDate}</span>
    </div>
  </div>

  <div class="project-actions">
    {#if onNavigate}
      <button class="btn btn-primary" onclick={handleViewDetail}>查看明細</button>
    {/if}
    {#if hasPermission('edit')}
      <button class="btn btn-edit" onclick={handleViewDetail}>編輯</button>
    {/if}
    {#if hasPermission('review')}
      <button class="btn btn-review">審核</button>
    {/if}
    {#if hasPermission('delete')}
      <button class="btn btn-delete">刪除</button>
    {/if}
  </div>

  {#if permissions.length === 0}
    <div class="no-perm-hint">目前沒有任何操作權限</div>
  {/if}
</div>

<style>
  .project-card {
    font-family: system-ui, sans-serif;
    color: #e0e0e0;
  }

  .project-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  .project-status {
    font-size: 0.75em;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 4px;
    background: #2a2a3a;
    color: #a0a0a0;
  }

  .project-status.planning {
    background: rgba(243, 156, 18, 0.15);
    color: #f39c12;
  }

  .project-code {
    font-size: 0.8em;
    color: #a0a0a0;
    font-family: monospace;
  }

  .project-name {
    font-size: 1.1em;
    font-weight: 700;
    color: #e0e0e0;
    margin: 0 0 16px;
    line-height: 1.4;
  }

  .project-progress {
    margin-bottom: 16px;
  }

  .progress-label {
    display: flex;
    justify-content: space-between;
    font-size: 0.82em;
    color: #a0a0a0;
    margin-bottom: 6px;
  }

  .progress-value {
    font-weight: 700;
    color: #f39c12;
  }

  .progress-bar {
    height: 8px;
    background: #2a2a3a;
    border-radius: 4px;
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #f39c12, #e67e22);
    border-radius: 4px;
    transition: width 0.3s;
  }

  .project-info {
    margin-bottom: 16px;
  }

  .info-row {
    display: flex;
    justify-content: space-between;
    padding: 6px 0;
    font-size: 0.85em;
    border-bottom: 1px solid #2a2a3a;
  }

  .info-row:last-child {
    border-bottom: none;
  }

  .info-label {
    color: #a0a0a0;
  }

  .info-value {
    color: #c8c8c8;
    font-weight: 500;
  }

  .project-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .btn {
    padding: 7px 16px;
    border: none;
    border-radius: 6px;
    font-size: 0.82em;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.2s;
  }

  .btn:hover {
    opacity: 0.85;
  }

  .btn-primary {
    background: #9c27b0;
    color: white;
  }

  .btn-edit {
    background: #3498db;
    color: white;
  }

  .btn-review {
    background: #f39c12;
    color: white;
  }

  .btn-delete {
    background: #e74c3c;
    color: white;
  }

  .no-perm-hint {
    margin-top: 12px;
    font-size: 0.8em;
    color: #e74c3c;
    opacity: 0.8;
  }
</style>
