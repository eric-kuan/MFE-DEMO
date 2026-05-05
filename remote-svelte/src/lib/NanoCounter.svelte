<script lang="ts">
  import { $count as countStore, $messages as messagesStore, increment, decrement, sendMessage as sendMsg } from 'remoteVue/SharedStore'
  import type { ChatMessage } from 'remoteVue/SharedStore'
  import { onMount, onDestroy, tick } from 'svelte'

  let count = $state(countStore.get())
  let messages: ChatMessage[] = $state(messagesStore.get())
  let inputMsg = $state('')
  let chatBox: HTMLDivElement

  let unsubCount: () => void
  let unsubMessages: () => void

  onMount(() => {
    unsubCount = countStore.subscribe((v: number) => { count = v })
    unsubMessages = messagesStore.subscribe((v: ChatMessage[]) => { messages = v })
  })

  onDestroy(() => {
    unsubCount?.()
    unsubMessages?.()
  })

  async function handleSend() {
    if (inputMsg.trim()) {
      sendMsg('svelte', inputMsg.trim())
      inputMsg = ''
      await tick()
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight
    }
  }
</script>

<div class="nano-counter">
  <h3>🟠 Svelte 端 (nanostores)</h3>

  <div class="counter-section">
    <button onclick={decrement}>−</button>
    <span class="count">{count}</span>
    <button onclick={increment}>+</button>
  </div>

  <div class="chat-box" bind:this={chatBox}>
    {#if messages.length === 0}
      <div class="empty">還沒有訊息，開始聊天吧！</div>
    {/if}
    {#each messages as msg (msg.id)}
      <div class="chat-msg" class:mine={msg.from === 'svelte'} class:theirs={msg.from === 'vue'}>
        <span class="msg-from">{msg.from === 'svelte' ? 'Svelte' : 'Vue'}</span>
        <span class="msg-text">{msg.text}</span>
        <span class="msg-time">{msg.time}</span>
      </div>
    {/each}
  </div>

  <div class="message-input">
    <input
      bind:value={inputMsg}
      placeholder="輸入訊息..."
      onkeydown={(e) => e.key === 'Enter' && handleSend()}
    />
    <button onclick={handleSend}>發送</button>
  </div>
</div>

<style>
  .nano-counter {
    font-family: system-ui, sans-serif;
    color: #e0e0e0;
  }

  h3 {
    margin: 0 0 16px;
    color: #ff6b35;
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
    background: #ff6b35;
    color: white;
    font-size: 20px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .counter-section button:hover {
    background: #e55a2b;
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
    background: rgba(255, 107, 53, 0.12);
  }

  .chat-msg.theirs {
    background: rgba(66, 185, 131, 0.12);
  }

  .msg-from {
    font-weight: 700;
    font-size: 0.8em;
    flex-shrink: 0;
  }

  .mine .msg-from {
    color: #ff6b35;
  }

  .theirs .msg-from {
    color: #42b983;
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
    background: #ff6b35;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
  }
</style>
