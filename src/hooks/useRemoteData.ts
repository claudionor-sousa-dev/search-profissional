import { useCallback, useEffect, useState } from 'react'
import type { AsyncState } from './useAsync'

interface Result<T> {
  load: () => Promise<T>
  state: Exclude<AsyncState<T>, { status: 'loading' }>
}

interface Options {
  /** Ao refazer a busca (ex.: filtros), mantém os dados anteriores na tela até a resposta chegar. */
  keepPreviousData?: boolean
}

const LOADING = { status: 'loading' } as const

/**
 * Como useAsync, mas pensado para telas de gerenciamento: `reload` atualiza em
 * segundo plano (mantendo os dados atuais na tela) e `setData` aplica o resultado
 * de uma alteração sem nova requisição. `load` deve ser estável (useCallback).
 */
export function useRemoteData<T>(load: () => Promise<T>, { keepPreviousData = false }: Options = {}) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result<T> | null>(null)

  useEffect(() => {
    let active = true
    load()
      .then((data) => {
        if (active) setResult({ load, state: { status: 'success', data } })
      })
      .catch((error: unknown) => {
        if (active) {
          setResult({
            load,
            state: { status: 'error', error: error instanceof Error ? error : new Error('Erro inesperado.') },
          })
        }
      })
    return () => {
      active = false
    }
  }, [load, attempt])

  const isCurrent = result !== null && result.load === load
  const showPrevious = !isCurrent && keepPreviousData && result?.state.status === 'success'
  const state: AsyncState<T> = isCurrent || showPrevious ? result.state : LOADING

  const reload = useCallback(() => setAttempt((value) => value + 1), [])
  const setData = useCallback((data: T) => setResult({ load, state: { status: 'success', data } }), [load])

  return {
    state,
    data: state.status === 'success' ? state.data : null,
    /** Verdadeiro enquanto uma nova busca acontece com dados anteriores na tela. */
    isRefreshing: showPrevious,
    reload,
    setData,
  }
}
