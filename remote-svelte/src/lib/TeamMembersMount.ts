import { mount, unmount } from 'svelte'
import TeamMembers from './TeamMembers.svelte'

export function mountTeamMembers(target: HTMLElement, props: Record<string, any> = {}) {
  const instance = mount(TeamMembers, { target, props })

  return {
    destroy() {
      unmount(instance)
    },
  }
}
