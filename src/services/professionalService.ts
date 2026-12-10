import type { Category } from '../interfaces/CategoryInterface'
import type { Professional } from '../interfaces/ProfessionalInterface'
import type { SearchFilters } from '../interfaces/SearchFiltersInterface'
import { formatLocation } from '../utils/format'
import { toProfessional } from '../utils/providerMapper'
import { normalizeText } from '../utils/text'
import { getActiveCategories } from './categoryService'
import { readDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { findSubscription, runSubscriptionMaintenance } from './mocks/subscriptionRepository'
import { canPublishProfile } from '../utils/subscription'
import { matchesAvailabilityFilter } from '../utils/availability'
import { compareByRelevance, getSearchComparator, matchesMinRating, matchesResponseTime } from '../utils/searchFilters'

/**
 * Dados públicos (site dos clientes). Lê a base simulada com uma latência
 * fictícia; quando o backend existir, apenas estas funções precisarão mudar.
 * Somente perfis ativos e com período gratuito válido ou assinatura vigente são exibidos
 * (a checagem de data e hora é refeita a cada leitura; no produto real, pelo servidor).
 */

/** Aceita singular/plural simples ("eletricistas" encontra "eletricista"). */
function matchesToken(haystack: string, token: string): boolean {
  if (haystack.includes(token)) return true
  return token.length > 3 && token.endsWith('s') && haystack.includes(token.slice(0, -1))
}

function matchesQuery(professional: Professional, query: string): boolean {
  const tokens = normalizeText(query).split(' ').filter(Boolean)
  if (tokens.length === 0) return true

  const haystack = normalizeText(
    [
      professional.name,
      professional.specialty,
      professional.category.name,
      ...professional.additionalCategories.map((category) => category.name),
      professional.summary,
      ...professional.services.map((service) => service.name),
    ].join(' '),
  )
  return tokens.every((token) => matchesToken(haystack, token))
}

function matchesCity(professional: Professional, city: string): boolean {
  if (!city.trim()) return true
  return normalizeText(formatLocation(professional.location)).includes(normalizeText(city))
}

function matchesCategory(professional: Professional, slug: string): boolean {
  if (!slug) return true
  return professional.category.slug === slug || professional.additionalCategories.some((category) => category.slug === slug)
}

function activeProfessionals(): Professional[] {
  runSubscriptionMaintenance()
  const db = readDatabase()
  const now = Date.now()
  return db.providers
    .filter((provider) => provider.active && canPublishProfile(findSubscription(db, provider.id), now))
    .map((provider) =>
      toProfessional(
        provider,
        db.categories,
        db.reviews.filter((review) => review.providerId === provider.id),
      ),
    )
}

export function getCategories(): Promise<Category[]> {
  return getActiveCategories()
}

export function getCities(): Promise<string[]> {
  return simulateRequest(() => {
    const cities = new Set(activeProfessionals().map((professional) => formatLocation(professional.location)))
    return [...cities].sort((a, b) => a.localeCompare(b, 'pt-BR'))
  })
}

export function getFeaturedProfessionals(limit = 6): Promise<Professional[]> {
  return simulateRequest(() =>
    activeProfessionals()
      .filter((professional) => professional.featured)
      .sort(compareByRelevance)
      .slice(0, limit),
  )
}

export function searchProfessionals(filters: SearchFilters): Promise<Professional[]> {
  return simulateRequest(() => {
    const now = Date.now()
    return activeProfessionals()
      .filter((professional) => matchesCategory(professional, filters.categorySlug))
      .filter((professional) => matchesCity(professional, filters.city))
      .filter((professional) => matchesQuery(professional, filters.query))
      .filter((professional) => matchesAvailabilityFilter(professional.availability, filters.availability, now))
      .filter((professional) => filters.emergency !== 'sim' || professional.availability.emergency)
      .filter((professional) => matchesMinRating(professional, filters.minRating))
      .filter((professional) => filters.withPhotos !== 'sim' || professional.gallery.length > 0)
      .filter((professional) => matchesResponseTime(professional, filters.maxResponseTime))
      .filter((professional) => filters.verified !== 'sim' || professional.verified)
      .sort(getSearchComparator(filters.sort))
  })
}

export function getProfessionalBySlug(slug: string): Promise<Professional | null> {
  return simulateRequest(() => activeProfessionals().find((item) => item.slug === slug) ?? null)
}

/** Perfis públicos com os ids informados, na mesma ordem (ids indisponíveis são ignorados). */
export function getProfessionalsByIds(ids: readonly string[]): Promise<Professional[]> {
  return simulateRequest(() => {
    if (ids.length === 0) return []
    const byId = new Map(activeProfessionals().map((professional) => [professional.id, professional]))
    return ids.map((id) => byId.get(id)).filter((professional): professional is Professional => professional !== undefined)
  })
}
