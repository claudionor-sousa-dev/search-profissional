import { UserRole, type AuthUser } from '../interfaces/UserInterface'

/**
 * Permissões por perfil. No frontend servem para esconder telas e ações;
 * a autorização definitiva precisará ser validada também no backend.
 */
export type Permission =
  | 'own-profile:manage'
  | 'admin-panel:access'
  | 'providers:manage'
  | 'subscriptions:manage'
  | 'categories:manage'
  | 'users:manage'
  | 'admins:manage'
  | 'settings:manage'

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  [UserRole.Provider]: ['own-profile:manage'],
  [UserRole.Admin]: [
    'admin-panel:access',
    'providers:manage',
    'subscriptions:manage',
    'categories:manage',
    'users:manage',
    'admins:manage',
    'settings:manage',
  ],
}

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.Provider]: 'Prestador',
  [UserRole.Admin]: 'Administrador',
}

export function hasPermission(user: Pick<AuthUser, 'role'> | null, permission: Permission): boolean {
  return user !== null && ROLE_PERMISSIONS[user.role].includes(permission)
}
