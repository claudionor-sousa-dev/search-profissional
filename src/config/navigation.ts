import type { IconName } from '../components/Icon'
import { UserRole } from '../interfaces/UserInterface'
import { ROUTES } from './app'

export interface DashboardNavItem {
  label: string
  to: string
  icon: IconName
  /** Ativo somente na rota exata (ex.: página inicial do painel). */
  end?: boolean
}

export const PROVIDER_NAV_ITEMS: DashboardNavItem[] = [
  { label: 'Visão geral', to: ROUTES.panel.root, icon: 'layoutGrid', end: true },
  { label: 'Meu perfil', to: ROUTES.panel.profile, icon: 'user' },
  { label: 'Meus serviços', to: ROUTES.panel.services, icon: 'briefcase' },
  { label: 'Galeria de fotos', to: ROUTES.panel.gallery, icon: 'image' },
  { label: 'Disponibilidade', to: ROUTES.panel.availability, icon: 'calendar' },
  { label: 'Orçamentos', to: ROUTES.panel.quotes, icon: 'receipt' },
  { label: 'Avaliações', to: ROUTES.panel.reviews, icon: 'star' },
  { label: 'Desempenho', to: ROUTES.panel.performance, icon: 'chartBar' },
  { label: 'Minha assinatura', to: ROUTES.panel.subscription, icon: 'creditCard' },
  { label: 'Configurações', to: ROUTES.panel.settings, icon: 'settings' },
]

export const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { label: 'Dashboard', to: ROUTES.admin.root, icon: 'chartBar', end: true },
  { label: 'Prestadores', to: ROUTES.admin.providers, icon: 'briefcase' },
  { label: 'Assinaturas', to: ROUTES.admin.subscriptions, icon: 'creditCard' },
  { label: 'Verificações', to: ROUTES.admin.verifications, icon: 'shield' },
  { label: 'Categorias', to: ROUTES.admin.categories, icon: 'tag' },
  { label: 'Usuários', to: ROUTES.admin.users, icon: 'users' },
  { label: 'Configurações', to: ROUTES.admin.settings, icon: 'settings' },
]

/** Página inicial de cada perfil após o login. */
export const ROLE_HOME: Record<UserRole, string> = {
  [UserRole.Provider]: ROUTES.panel.root,
  [UserRole.Admin]: ROUTES.admin.root,
}

/** Indica se o perfil pode abrir o caminho (usado para o redirecionamento pós-login). */
export function canAccessPath(role: UserRole, path: string): boolean {
  if (path.startsWith(ROUTES.admin.root)) return role === UserRole.Admin
  if (path.startsWith(ROUTES.panel.root)) return role === UserRole.Provider
  return true
}
