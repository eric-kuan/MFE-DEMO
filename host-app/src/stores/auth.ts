import { atom } from 'nanostores'

export const $permissions = atom<string[]>(['edit', 'review', 'delete'])
export const $currentRole = atom<string>('管理員')

const rolePermissions: Record<string, string[]> = {
  '管理員': ['edit', 'review', 'delete'],
  '審核員': ['review'],
  '一般使用者': [],
}

export function switchRole(role: string) {
  $currentRole.set(role)
  $permissions.set(rolePermissions[role] || [])
}
