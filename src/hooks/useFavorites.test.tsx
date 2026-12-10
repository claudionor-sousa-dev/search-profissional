import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FAVORITES_STORAGE_KEY } from '../utils/favorites'
import { useFavorites } from './useFavorites'

describe('useFavorites', () => {
  it('atualiza todos os componentes quando um favorito muda', () => {
    const first = renderHook(() => useFavorites())
    const second = renderHook(() => useFavorites())

    act(() => {
      first.result.current.toggle('p-01')
    })

    expect(second.result.current.count).toBe(1)
    expect(second.result.current.isFavorite('p-01')).toBe(true)
  })

  it('RNF-02: acompanha alterações feitas em outra aba', () => {
    const { result } = renderHook(() => useFavorites())

    act(() => {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['p-05', 'p-06']))
      window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_STORAGE_KEY }))
    })

    expect(result.current.ids).toEqual(['p-05', 'p-06'])
  })
})
