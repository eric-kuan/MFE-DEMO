<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface User {
  name: string
  email: string
  phone: string
  company: string
  city: string
  avatar: string
}

const users = ref<User[]>([])
const loading = ref(false)
const error = ref('')
const searchText = ref('')
const fetchCount = ref(0)
const lastFetchTime = ref('')

async function fetchUsers() {
  loading.value = true
  error.value = ''
  users.value = []
  try {
    const [res] = await Promise.all([
      fetch('https://randomuser.me/api/?results=10'),
      // 最少顯示 400ms loading，讓使用者看到載入狀態
      new Promise((r) => setTimeout(r, 400)),
    ])
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    users.value = data.results.map((u: any) => ({
      name: `${u.name.first} ${u.name.last}`,
      email: u.email,
      phone: u.phone,
      company: u.location.state,
      city: u.location.city,
      avatar: u.picture.thumbnail,
    }))
    fetchCount.value++
    lastFetchTime.value = new Date().toLocaleTimeString('zh-TW')
  } catch (e: any) {
    error.value = e.message || '載入失敗'
  } finally {
    loading.value = false
  }
}

const filteredUsers = computed(() => {
  if (!searchText.value.trim()) return users.value
  const keyword = searchText.value.toLowerCase()
  return users.value.filter(
    (u) =>
      u.name.toLowerCase().includes(keyword) ||
      u.email.toLowerCase().includes(keyword) ||
      u.company.toLowerCase().includes(keyword) ||
      u.city.toLowerCase().includes(keyword)
  )
})

onMounted(() => {
  fetchUsers()
})
</script>

<template>
  <div class="user-list">
    <div class="list-header">
      <h3>人員清單</h3>
      <div class="list-meta">
        <span v-if="lastFetchTime" class="meta-time">最後更新：{{ lastFetchTime }}</span>
        <span class="meta-count">第 {{ fetchCount }} 次請求</span>
      </div>
    </div>

    <div class="list-toolbar">
      <div class="search-box">
        <input
          v-model="searchText"
          placeholder="搜尋姓名、Email、公司、城市..."
        />
      </div>
      <button class="refresh-btn" @click="fetchUsers" :disabled="loading">
        {{ loading ? '載入中...' : '重新取得' }}
      </button>
    </div>

    <div class="api-info">
      <code>GET https://randomuser.me/api/?results=10</code>
      <span class="api-note">Remote 元件自行呼叫，不經過 Host — 每次重新取得都是不同的人</span>
    </div>

    <div v-if="loading && users.length === 0" class="list-loading">
      <div class="spinner"></div>
      <span>正在從外部 API 取得資料...</span>
    </div>

    <div v-else-if="error" class="list-error">
      <span class="error-icon">❌</span>
      <span>{{ error }}</span>
    </div>

    <div v-else>
      <div class="filter-result" v-if="searchText.trim()">
        搜尋「{{ searchText }}」— 找到 {{ filteredUsers.length }} / {{ users.length }} 筆
      </div>

      <div class="user-table">
        <div class="table-head">
          <span class="col-name">姓名</span>
          <span class="col-email">Email</span>
          <span class="col-company">地區</span>
          <span class="col-city">城市</span>
        </div>
        <div
          v-for="user in filteredUsers"
          :key="user.id"
          class="table-row"
        >
          <span class="col-name">
            <img class="user-avatar-img" :src="user.avatar" :alt="user.name" />
            {{ user.name }}
          </span>
          <span class="col-email">{{ user.email }}</span>
          <span class="col-company">{{ user.company }}</span>
          <span class="col-city">{{ user.city }}</span>
        </div>
        <div v-if="filteredUsers.length === 0" class="table-empty">
          沒有符合的結果
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.user-list {
  font-family: system-ui, sans-serif;
  color: var(--mfe-text, #e0e0e0);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

h3 {
  margin: 0;
  font-size: 1.05em;
  color: var(--mfe-text, #e0e0e0);
}

.list-meta {
  display: flex;
  gap: 12px;
  font-size: 0.78em;
  color: #a0a0a0;
}

.meta-count {
  background: rgba(66, 185, 131, 0.1);
  color: #42b983;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
}

.list-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.search-box {
  flex: 1;
}

.search-box input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--mfe-input-border, #3a3a4a);
  border-radius: 6px;
  background: var(--mfe-input-bg, #2a2a3a);
  color: var(--mfe-text, #e0e0e0);
  font-size: 0.88em;
  box-sizing: border-box;
}

.search-box input::placeholder {
  color: #666;
}

.search-box input:focus {
  outline: none;
  border-color: #42b983;
}

.refresh-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  background: #42b983;
  color: white;
  font-size: 0.85em;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
}

.refresh-btn:hover:not(:disabled) {
  background: #38a373;
}

.refresh-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.api-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.api-info code {
  font-size: 0.78em;
  background: rgba(66, 185, 131, 0.1);
  color: #42b983;
  padding: 4px 10px;
  border-radius: 4px;
}

.api-note {
  font-size: 0.75em;
  color: #a0a0a0;
}

.list-loading {
  text-align: center;
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #a0a0a0;
  font-size: 0.88em;
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid #2e2e3e;
  border-top-color: #42b983;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.list-error {
  text-align: center;
  padding: 24px;
  color: #e74c3c;
  font-size: 0.88em;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.filter-result {
  font-size: 0.82em;
  color: #a0a0a0;
  margin-bottom: 10px;
  padding: 6px 12px;
  background: rgba(255, 215, 0, 0.06);
  border-left: 3px solid #ffd700;
  border-radius: 4px;
}

.user-table {
  border: 1px solid var(--mfe-border, #2e2e3e);
  border-radius: 8px;
  overflow: hidden;
}

.table-head {
  display: grid;
  grid-template-columns: 1.5fr 1.5fr 1fr 0.8fr;
  padding: 10px 14px;
  background: #252535;
  gap: 8px;
}

.table-head span {
  font-size: 0.78em;
  font-weight: 700;
  color: #a0a0a0;
}

.table-row {
  display: grid;
  grid-template-columns: 1.5fr 1.5fr 1fr 0.8fr;
  padding: 10px 14px;
  border-bottom: 1px solid var(--mfe-border, #2a2a3a);
  gap: 8px;
  align-items: center;
  font-size: 0.85em;
}

.table-row:last-child {
  border-bottom: none;
}

.table-row:hover {
  background: rgba(255, 255, 255, 0.02);
}

.col-name {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--mfe-text, #e0e0e0);
  font-weight: 500;
}

.user-avatar-img {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  flex-shrink: 0;
  object-fit: cover;
}

.col-email {
  color: #b8b8b8;
  font-size: 0.9em;
}

.col-company {
  color: #b8b8b8;
}

.col-city {
  color: #a0a0a0;
}

.table-empty {
  text-align: center;
  padding: 24px;
  color: #666;
  font-size: 0.88em;
}
</style>
