import { describe, expect, it } from 'vitest'
import type { ResponseTime } from '../interfaces/AvailabilityInterface'
import type { Professional } from '../interfaces/ProfessionalInterface'
import { readDatabase } from '../services/mocks/database'
import { toProfessional } from './providerMapper'
import { getSearchComparator, matchesMinRating, matchesResponseTime } from './searchFilters'

const base = (): Professional => {
  const db = readDatabase()
  return toProfessional(db.providers[0], db.categories)
}

const make = (
  name: string,
  { average = 0, total = 0, responseTime = 'ate-24h', featured = false }: {
    average?: number
    total?: number
    responseTime?: ResponseTime
    featured?: boolean
  } = {},
): Professional => {
  const professional = base()
  return {
    ...professional,
    id: name,
    name,
    featured,
    rating: { average, total },
    availability: { ...professional.availability, responseTime },
  }
}

describe('matchesMinRating', () => {
  it('CA-01: aceita só médias iguais ou acima do mínimo', () => {
    expect(matchesMinRating(make('A', { average: 4, total: 3 }), '4')).toBe(true)
    expect(matchesMinRating(make('B', { average: 3.9, total: 3 }), '4')).toBe(false)
    expect(matchesMinRating(make('C', { average: 4.5, total: 1 }), '4.5')).toBe(true)
  })

  it('RN-04: sem avaliações só passa quando não há mínimo', () => {
    expect(matchesMinRating(make('A'), '3')).toBe(false)
    expect(matchesMinRating(make('A'), '')).toBe(true)
  })
})

describe('matchesResponseTime', () => {
  it('CA-05/RN-05: aceita o prazo escolhido ou mais rápido', () => {
    expect(matchesResponseTime(make('A', { responseTime: 'ate-1h' }), 'ate-3h')).toBe(true)
    expect(matchesResponseTime(make('B', { responseTime: 'ate-3h' }), 'ate-3h')).toBe(true)
    expect(matchesResponseTime(make('C', { responseTime: 'mesmo-dia' }), 'ate-3h')).toBe(false)
    expect(matchesResponseTime(make('D', { responseTime: 'ate-48h' }), '')).toBe(true)
  })
})

describe('getSearchComparator', () => {
  const names = (list: Professional[]) => list.map((professional) => professional.name)

  it('relevância: destaques primeiro, depois por nome', () => {
    const list = [make('Bruno'), make('Ana'), make('Carla', { featured: true })]
    expect(names(list.sort(getSearchComparator('')))).toEqual(['Carla', 'Ana', 'Bruno'])
  })

  it('CA-02/RN-02: maior média primeiro, desempate por quantidade e sem avaliações por último', () => {
    const list = [
      make('Sem avaliações', { featured: true }),
      make('Média 4 (2)', { average: 4, total: 2 }),
      make('Média 4,8', { average: 4.8, total: 1 }),
      make('Média 4 (10)', { average: 4, total: 10 }),
    ]
    expect(names(list.sort(getSearchComparator('avaliacao')))).toEqual([
      'Média 4,8',
      'Média 4 (10)',
      'Média 4 (2)',
      'Sem avaliações',
    ])
  })

  it('CA-05: resposta mais rápida primeiro', () => {
    const list = [
      make('Dia', { responseTime: 'mesmo-dia' }),
      make('48h', { responseTime: 'ate-48h' }),
      make('1h', { responseTime: 'ate-1h' }),
      make('3h', { responseTime: 'ate-3h' }),
    ]
    expect(names(list.sort(getSearchComparator('resposta')))).toEqual(['1h', '3h', 'Dia', '48h'])
  })
})
