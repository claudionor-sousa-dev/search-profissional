import type { ProfileDailyStats } from '../../interfaces/PerformanceInterface'
import type { ProviderAccount } from '../../interfaces/ProviderAccountInterface'
import { toLocalDateKey } from '../../utils/availability'
import { DEMO_PROVIDER_ID } from './demoAccounts'

// Visitas aos domingos e sábados são menores; dias úteis variam pouco.
const WEEKDAY_FACTOR = [0.55, 1.1, 1.05, 1, 1.05, 0.95, 0.8]

/** Ruído determinístico entre 0 e 1 (os números se repetem a cada recriação da base). */
function noise(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

/**
 * Estatísticas diárias fictícias da conta de demonstração, desde o cadastro até hoje,
 * com crescimento gradual. As demais contas começam zeradas e só contam as interações reais.
 */
export function seedProfileStats(providers: readonly ProviderAccount[], now: number): ProfileDailyStats[] {
  const demo = providers.find((provider) => provider.id === DEMO_PROVIDER_ID)
  if (!demo) return []

  const today = new Date(now)
  const signup = new Date(demo.createdAt)
  signup.setHours(0, 0, 0, 0)
  // Hoje ainda não terminou: conta só a parte do dia já passada.
  const todayShare = Math.max(0.15, (today.getHours() + today.getMinutes() / 60) / 24)

  const stats: ProfileDailyStats[] = []
  for (let age = 0; ; age++) {
    const day = new Date(signup.getFullYear(), signup.getMonth(), signup.getDate() + age)
    const date = toLocalDateKey(day.getTime())
    const isToday = date === toLocalDateKey(now)
    if (day.getTime() > now && !isToday) break

    const growth = 4 + age * 0.09
    const share = isToday ? todayShare : 1
    const views = Math.round(growth * WEEKDAY_FACTOR[day.getDay()] * (0.7 + noise(age + 1) * 0.6) * share)
    stats.push({
      providerId: demo.id,
      date,
      views,
      whatsappClicks: Math.round(views * (0.1 + noise(age + 101) * 0.08)),
      phoneClicks: Math.round(views * noise(age + 211) * 0.05),
    })
    if (isToday) break
  }
  return stats
}
