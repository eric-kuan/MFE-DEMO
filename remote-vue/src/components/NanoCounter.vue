<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { useStore } from '@nanostores/vue'
import { $count, $messages, increment, decrement, sendMessage as sendMsg } from '../stores/shared'

const count = useStore($count)
const messages = useStore($messages)

const inputMsg = ref('')
const chatBox = ref<HTMLDivElement>()

function handleSend() {
  if (inputMsg.value.trim()) {
    sendMsg('vue', inputMsg.value.trim())
    inputMsg.value = ''
    nextTick(() => {
      if (chatBox.value) chatBox.value.scrollTop = chatBox.value.scrollHeight
    })
  }
}
</script>

<template>
  <div class="nano-counter">
    <h3>🟢 Vue 端 (nanostores)</h3>

    <div class="counter-section">
      <button @click="decrement">−</button>
      <span class="count">{{ count }}</span>
      <button @click="increment">+</button>
    </div>

    <div class="chat-box" ref="chatBox">
      <div v-if="messages.length === 0" class="empty">還沒有訊息，開始聊天吧！</div>
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="chat-msg"
        :class="{ mine: msg.from === 'vue', theirs: msg.from === 'svelte' }"
      >
        <span class="msg-from">{{ msg.from === 'vue' ? 'Vue' : 'Svelte' }}</span>
        <span class="msg-text">{{ msg.text }}</span>
        <span class="msg-time">{{ msg.time }}</span>
      </div>
    </div>

    <div class="message-input">
      <input
        v-model="inputMsg"
        placeholder="輸入訊息..."
        @keyup.enter="handleSend"
      />
      <button @click="handleSend">發送</button>
    </div>
  </div>
</template>

<style scoped>
.nano-counter {
  font-family: system-ui, sans-serif;
  color: #e0e0e0;
}

h3 {
  margin: 0 0 16px;
  color: #42b983;
}

.counter-section {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.counter-section button {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  background: #42b983;
  color: white;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.counter-section button:hover {
  background: #38a373;
}

.count {
  font-size: 2em;
  font-weight: 700;
  color: #e0e0e0;
  min-width: 60px;
  text-align: center;
}

.chat-box {
  height: 200px;
  overflow-y: auto;
  border: 1px solid #2e2e3e;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
  background: #16171d;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.empty {
  color: #666;
  text-align: center;
  margin: auto;
  font-size: 0.9em;
}

.chat-msg {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 0.9em;
}

.chat-msg.mine {
  background: rgba(66, 185, 131, 0.12);
}

.chat-msg.theirs {
  background: rgba(255, 107, 53, 0.12);
}

.msg-from {
  font-weight: 700;
  font-size: 0.8em;
  flex-shrink: 0;
}

.mine .msg-from {
  color: #42b983;
}

.theirs .msg-from {
  color: #ff6b35;
}

.msg-text {
  flex: 1;
  color: #e0e0e0;
}

.msg-time {
  font-size: 0.7em;
  color: #666;
  flex-shrink: 0;
}

.message-input {
  display: flex;
  gap: 8px;
}

.message-input input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #3a3a4a;
  border-radius: 6px;
  font-size: 14px;
  background-color: #2a2a3a;
  color: #e0e0e0;
}

.message-input input::placeholder {
  color: #888;
}

.message-input button {
  padding: 8px 16px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
</style>
