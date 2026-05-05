import { mount, unmount } from 'svelte'
import NanoCounter from './NanoCounter.svelte'

export function mountNanoCounter(target: HTMLElement, props: Record<string, any> = {}) {
  const instance = mount(NanoCounter, { target, props })

  return {
    destroy() {
      unmount(instance)
    },
  }
}
