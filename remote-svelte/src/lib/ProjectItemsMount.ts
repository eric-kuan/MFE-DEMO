import { mount, unmount } from 'svelte'
import ProjectItems from './ProjectItems.svelte'

export function mountProjectItems(target: HTMLElement, props: Record<string, any> = {}) {
  const instance = mount(ProjectItems, { target, props })

  return {
    destroy() {
      unmount(instance)
    },
  }
}
