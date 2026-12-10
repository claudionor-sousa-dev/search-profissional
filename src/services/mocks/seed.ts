import type { PlatformSettings } from '../../interfaces/PlatformInterface'
import type { ProviderAccount } from '../../interfaces/ProviderAccountInterface'
import { UserRole, type UserAccount } from '../../interfaces/UserInterface'
import { daysAgo } from '../../utils/date'
import { categoriesMock } from './categories'
import { DEMO_ACCOUNTS } from '../../config/demoAccounts'
import { DEMO_PASSWORD_HASHES, DEMO_PROVIDER_ID } from './demoAccounts'
import { generateCnpj, generateCpf } from './documents'
import { professionalsMock } from './professionals'
import { DATABASE_VERSION, type MockDatabase } from './database'
import { seedAvailability } from './availability'
import { seedProfileStats } from './profileStats'
import { seedQuoteRequests } from './quoteRequests'
import { seedReviews } from './reviews'
import { seedSubscriptions } from './seedSubscriptions'
import { seedVerification } from './verification'
import { canPublishProfile } from '../../utils/subscription'

// Dias desde o cadastro de cada prestador fictício (alguns recentes, para o dashboard).
const SIGNUP_DAYS_AGO = [210, 180, 150, 128, 110, 96, 81, 70, 58, 47, 39, 26, 18, 11, 6, 2]

const SAMPLE_NEIGHBORHOODS = ['Centro', 'Jardim América', 'Vila Nova', 'Bela Vista', 'Santa Cecília']

export const DEFAULT_SETTINGS: PlatformSettings = {
  allowProviderEmailChange: true,
  recentSignupDays: 30,
}

function seedProviders(now: number): ProviderAccount[] {
  return professionalsMock.map((record, index) => {
    const createdAt = daysAgo(SIGNUP_DAYS_AGO[index % SIGNUP_DAYS_AGO.length], now)
    const isDemo = record.id === DEMO_PROVIDER_ID
    return {
      id: record.id,
      slug: record.slug,
      userId: `u-${record.id}`,
      name: record.name,
      businessName: '',
      type: record.type,
      document: record.type === 'empresa' ? generateCnpj(index + 1) : generateCpf(index + 1),
      email: isDemo ? DEMO_ACCOUNTS.provider.email : `${record.slug}@exemplo.com`,
      phone: record.phone,
      whatsapp: record.whatsapp,
      categoryId: record.categoryId,
      additionalCategoryIds: [],
      specialty: record.specialty,
      summary: record.summary,
      about: record.about,
      services: record.services,
      yearsOfExperience: record.yearsOfExperience,
      location: record.location,
      cep: '',
      neighborhood: SAMPLE_NEIGHBORHOODS[index % SAMPLE_NEIGHBORHOODS.length],
      coverage: record.serviceAreas.length > 1 ? 'cidade-regiao' : 'cidade',
      serviceAreas: record.serviceAreas,
      photoUrl: record.photoUrl ?? null,
      gallery: record.gallery,
      availability: seedAvailability(record.id, now),
      verification: seedVerification(record.id, now),
      featured: record.featured,
      // Definido a partir da assinatura em createSeedDatabase.
      active: false,
      createdAt,
      updatedAt: createdAt,
    }
  })
}

function seedUsers(providers: ProviderAccount[], now: number): UserAccount[] {
  const admins: UserAccount[] = [
    {
      id: 'u-admin',
      name: 'Ana Administradora',
      email: DEMO_ACCOUNTS.admin.email,
      role: UserRole.Admin,
      providerId: null,
      passwordHash: DEMO_PASSWORD_HASHES.admin,
      active: true,
      createdAt: daysAgo(365, now),
      lastLoginAt: null,
    },
    {
      id: 'u-suporte',
      name: 'Equipe de Suporte',
      email: 'suporte@teste.com',
      role: UserRole.Admin,
      providerId: null,
      passwordHash: null,
      active: true,
      createdAt: daysAgo(240, now),
      lastLoginAt: null,
    },
  ]

  const providerUsers = providers.map<UserAccount>((provider) => ({
    id: provider.userId ?? `u-${provider.id}`,
    name: provider.name,
    email: provider.email,
    role: UserRole.Provider,
    providerId: provider.id,
    // Só a conta de demonstração entra com senha; as demais são fictícias.
    passwordHash: provider.id === DEMO_PROVIDER_ID ? DEMO_PASSWORD_HASHES.provider : null,
    active: true,
    createdAt: provider.createdAt,
    lastLoginAt: null,
  }))

  return [...admins, ...providerUsers]
}

/** Base inicial da simulação, montada a partir dos dados mockados. */
export function createSeedDatabase(now = Date.now()): MockDatabase {
  const providers = seedProviders(now)
  const billing = seedSubscriptions(providers, now)
  // Só fica público quem tem período gratuito válido ou assinatura vigente.
  for (const provider of providers) {
    provider.active = canPublishProfile(
      billing.subscriptions.find((subscription) => subscription.providerId === provider.id),
      now,
    )
  }
  return {
    version: DATABASE_VERSION,
    categories: structuredClone(categoriesMock),
    providers,
    users: seedUsers(providers, now),
    settings: { ...DEFAULT_SETTINGS },
    ...billing,
    reviews: seedReviews(providers, now),
    quoteRequests: seedQuoteRequests(providers, now),
    profileStats: seedProfileStats(providers, now),
  }
}
