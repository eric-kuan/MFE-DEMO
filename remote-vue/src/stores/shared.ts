import { atom } from 'nanostores'

export interface ChatMessage {
  id: number
  from: 'vue' | 'svelte'
  text: string
  time: string
}

// 共享計數器
export const $count = atom(0)

// 共享聊天訊息
export const $messages = atom<ChatMessage[]>([])

let nextId = 1

export function increment() {
  $count.set($count.get() + 1)
}

export function decrement() {
  $count.set($count.get() - 1)
}

export function sendMessage(from: 'vue' | 'svelte', text: string) {
  const now = new Date()
  const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
  const msg: ChatMessage = { id: nextId++, from, text, time }
  $messages.set([...$messages.get(), msg])
}
