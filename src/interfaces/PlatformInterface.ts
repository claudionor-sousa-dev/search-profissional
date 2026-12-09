import type { SubscriptionStats } from './SubscriptionInterface'

export interface PlatformSettings {
  /** Permite que prestadores alterem o próprio e-mail de acesso. */
  allowProviderEmailChange: boolean
  /** Período (em dias) considerado para "cadastros recentes". */
  recentSignupDays: number
}

export interface CategoryStat {
  categoryId: string
  name: string
  count: number
}

export interface PlatformStats {
  totalProviders: number
  activeProviders: number
  inactiveProviders: number
  recentSignups: number
  recentSignupDays: number
  totalCategories: number
  activeCategories: number
  totalUsers: number
  adminUsers: number
  providersByCategory: CategoryStat[]
  latestProviders: { id: string; name: string; city: string; createdAt: string; active: boolean }[]
  subscriptions: SubscriptionStats
}
