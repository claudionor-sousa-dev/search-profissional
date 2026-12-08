import type { Category } from '../interfaces/CategoryInterface'
import type { Professional } from '../interfaces/ProfessionalInterface'
import type { SearchFilters } from '../interfaces/SearchFiltersInterface'
import { formatLocation } from '../utils/format'
import { normalizeText } from '../utils/text'
import { categoriesMock } from './mocks/categories'
import { professionalsMock, type ProfessionalRecord } from './mocks/professionals'

/**
 * Camada de acesso a dados. Por enquanto lê dados mockados com uma latência
 * simulada; quando o backend existir, apenas estas funções precisarão mudar.
 */

const SIMULATED_LATENCY_MS = 350

function simulateRequest<T>(data: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), SIMULATED_LATENCY_MS)
  })
}

function toProfessional(record: ProfessionalRecord): Professional {
  const { categoryId, ...rest } = record
  const category = categoriesMock.find((item) => item.id === categoryId)
  if (!category) {
    throw new Error(`Categoria não encontrada: ${categoryId}`)
  }
  return { ...rest, category }
}

function byFeaturedThenName(a: Professional, b: Professional): number {
  if (a.featured !== b.featured) return a.featured ? -1 : 1
  return a.name.localeCompare(b.name, 'pt-BR')
}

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

const allProfessionals = (): Professional[] => professionalsMock.map(toProfessional)

export function getCategories(): Promise<Category[]> {
  return simulateRequest(categoriesMock)
}

export function getCities(): Promise<string[]> {
  const cities = new Set(professionalsMock.map((record) => formatLocation(record.location)))
  return simulateRequest([...cities].sort((a, b) => a.localeCompare(b, 'pt-BR')))
}

export function getFeaturedProfessionals(limit = 6): Promise<Professional[]> {
  const featured = allProfessionals()
    .filter((professional) => professional.featured)
    .sort(byFeaturedThenName)
    .slice(0, limit)
  return simulateRequest(featured)
}

export function searchProfessionals(filters: SearchFilters): Promise<Professional[]> {
  const results = allProfessionals()
    .filter((professional) => !filters.categorySlug || professional.category.slug === filters.categorySlug)
    .filter((professional) => matchesCity(professional, filters.city))
    .filter((professional) => matchesQuery(professional, filters.query))
    .sort(byFeaturedThenName)
  return simulateRequest(results)
}

export function getProfessionalBySlug(slug: string): Promise<Professional | null> {
  const professional = allProfessionals().find((item) => item.slug === slug) ?? null
  return simulateRequest(professional)
}
