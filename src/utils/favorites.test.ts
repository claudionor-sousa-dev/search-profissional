import { describe, expect, it, vi } from 'vitest'
import {
  FAVORITES_LIMIT,
  FAVORITES_STORAGE_KEY,
  getFavoriteIds,
  isFavorite,
  removeFavorites,
  toggleFavorite,
} from './favorites'

describe('favorites', () => {
  it('CA-02: salva no localStorage, do mais recente para o mais antigo', () => {
    expect(toggleFavorite('p-01')).toBe(true)
    expect(toggleFavorite('p-02')).toBe(true)

    expect(getFavoriteIds()).toEqual(['p-02', 'p-01'])
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '[]')).toEqual(['p-02', 'p-01'])
  })

  it('remove ao alternar de novo', () => {
    toggleFavorite('p-01')

    expect(toggleFavorite('p-01')).toBe(false)
    expect(isFavorite('p-01')).toBe(false)
  })

  it('devolve a mesma referência enquanto nada muda', () => {
    toggleFavorite('p-01')
    expect(getFavoriteIds()).toBe(getFavoriteIds())
  })

  it('ignora dados corrompidos ou de outro formato', () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, '{"p-01": true}')
    expect(getFavoriteIds()).toEqual([])

    localStorage.setItem(FAVORITES_STORAGE_KEY, 'não é json')
    expect(getFavoriteIds()).toEqual([])

    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['p-01', 7, '', 'p-01', 'p-02']))
    expect(getFavoriteIds()).toEqual(['p-01', 'p-02'])
  })

  it(`guarda no máximo ${FAVORITES_LIMIT} favoritos, descartando os mais antigos`, () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from({ length: FAVORITES_LIMIT }, (_, i) => `p-${i}`)))

    toggleFavorite('novo')

    const ids = getFavoriteIds()
    expect(ids).toHaveLength(FAVORITES_LIMIT)
    expect(ids[0]).toBe('novo')
    expect(ids).not.toContain(`p-${FAVORITES_LIMIT - 1}`)
  })

  it('remove vários de uma vez', () => {
    toggleFavorite('p-01')
    toggleFavorite('p-02')
    toggleFavorite('p-03')

    removeFavorites(['p-01', 'p-03', 'p-99'])

    expect(getFavoriteIds()).toEqual(['p-02'])
  })

  it('continua funcionando em memória quando o navegador não deixa gravar', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError')
    })

    expect(toggleFavorite('p-01')).toBe(true)
    expect(isFavorite('p-01')).toBe(true)

    vi.restoreAllMocks()
    removeFavorites(['p-01']) // volta a gravar no localStorage e sai do modo em memória
    expect(getFavoriteIds()).toEqual([])
  })
})
