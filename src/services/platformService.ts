import type { PlatformSettings, PlatformStats } from '../interfaces/PlatformInterface'
import { UserRole } from '../interfaces/UserInterface'
import { isWithinLastDays } from '../utils/date'
import { requireUser } from './mocks/authorization'
import { readDatabase, resetDatabase, writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { computeSubscriptionStats, runSubscriptionMaintenance } from './mocks/subscriptionRepository'

/** Indicadores do dashboard administrativo. */
export function getPlatformStats(): Promise<PlatformStats> {
  return simulateRequest(() => {
    requireUser('admin-panel:access')
    runSubscriptionMaintenance()
    const db = readDatabase()
    const { providers, categories, users, settings } = db
    const days = settings.recentSignupDays

    const providersByCategory = categories
      .map((category) => ({
        categoryId: category.id,
        name: category.name,
        count: providers.filter((provider) => provider.categoryId === category.id).length,
      }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)

    return {
      totalProviders: providers.length,
      activeProviders: providers.filter((provider) => provider.active).length,
      inactiveProviders: providers.filter((provider) => !provider.active).length,
      recentSignups: providers.filter((provider) => isWithinLastDays(provider.createdAt, days)).length,
      recentSignupDays: days,
      totalCategories: categories.length,
      activeCategories: categories.filter((category) => category.active).length,
      totalUsers: users.length,
      adminUsers: users.filter((user) => user.role === UserRole.Admin).length,
      providersByCategory,
      latestProviders: [...providers]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5)
        .map((provider) => ({
          id: provider.id,
          name: provider.name,
          city: `${provider.location.city} - ${provider.location.state}`,
          createdAt: provider.createdAt,
          active: provider.active,
        })),
      subscriptions: computeSubscriptionStats(db),
    }
  })
}

/** Configurações gerais (leitura liberada a usuários autenticados). */
export function getPlatformSettings(): Promise<PlatformSettings> {
  return simulateRequest(() => {
    requireUser()
    return readDatabase().settings
  })
}

export function updatePlatformSettings(settings: PlatformSettings): Promise<PlatformSettings> {
  return simulateRequest(() => {
    requireUser('settings:manage')
    return writeDatabase((db) => {
      db.settings = { ...settings }
      return db.settings
    })
  }, 450)
}

/** Restaura os dados fictícios originais (útil para repetir demonstrações). */
export function resetDemoData(): Promise<void> {
  return simulateRequest(() => {
    requireUser('settings:manage')
    resetDatabase()
  }, 600)
}
