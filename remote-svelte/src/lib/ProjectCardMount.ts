import { mount, unmount } from 'svelte'
import ProjectCard from './ProjectCard.svelte'

export function mountProjectCard(target: HTMLElement, props: Record<string, any> = {}) {
  const instance = mount(ProjectCard, { target, props })

  return {
    destroy() {
      unmount(instance)
    },
  }
}
