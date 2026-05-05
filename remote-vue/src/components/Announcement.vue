<script setup lang="ts">
const announcement = {
  // ↓↓↓ 試試看：把下面這行換成另一個標題，儲存後觀察 Host 頁面 ↓↓↓
  title: '工地安全公告',
  // title: '緊急停工通知',
  date: '2026-04-29',
  content: '本週五（5/1）全工區進行消防演練，所有進場人員請於上午 9:00 前至 B 棟集合區報到。',
  level: 'warning',
  author: '工安室 陳主任',
}
</script>

<template>
  <div class="announcement" :class="announcement.level">
    <div class="ann-header">
      <span class="ann-level" v-if="announcement.level === 'warning'">重要</span>
      <span class="ann-level info" v-else>公告</span>
      <span class="ann-date">{{ announcement.date }}</span>
    </div>
    <h3 class="ann-title">{{ announcement.title }}</h3>
    <p class="ann-content">{{ announcement.content }}</p>
    <div class="ann-footer">
      <span class="ann-author">發佈者：{{ announcement.author }}</span>
    </div>
  </div>
</template>

<style scoped>
.announcement {
  font-family: system-ui, sans-serif;
  color: #e0e0e0;
  padding: 20px;
  border-radius: 10px;
  background: #16171d;
  border-left: 4px solid #3a3a4a;
}

.announcement.warning {
  border-left-color: #f39c12;
}

.announcement.info {
  border-left-color: #3498db;
}

.ann-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.ann-level {
  font-size: 0.72em;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 4px;
  background: rgba(243, 156, 18, 0.15);
  color: #f39c12;
}

.ann-level.info {
  background: rgba(52, 152, 219, 0.15);
  color: #5dade2;
}

.ann-date {
  font-size: 0.8em;
  color: #a0a0a0;
}

.ann-title {
  font-size: 1.1em;
  font-weight: 700;
  color: #e0e0e0;
  margin: 0 0 10px;
}

.ann-content {
  font-size: 0.9em;
  color: #c8c8c8;
  line-height: 1.7;
  margin: 0 0 14px;
}

.ann-footer {
  border-top: 1px solid #2e2e3e;
  padding-top: 10px;
}

.ann-author {
  font-size: 0.8em;
  color: #a0a0a0;
}
</style>
