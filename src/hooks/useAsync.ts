import { useCallback, useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; data: T }

type SettledState<T> = Exclude<AsyncState<T>, { status: 'loading' }>

interface SettledResult<T> {
  load: () => Promise<T>
  attempt: number
  state: SettledState<T>
}

const LOADING = { status: 'loading' } as const

/**
 * Executa uma função assíncrona e expõe seu estado (carregando, erro, sucesso).
 * `load` deve ser estável (useCallback) — a requisição é refeita quando ela muda.
 */
export function useAsync<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<SettledResult<T> | null>(null)

  useEffect(() => {
    let active = true

    load()
      .then((data) => {
        if (active) setResult({ load, attempt, state: { status: 'success', data } })
      })
      .catch((error: unknown) => {
        if (active) {
          setResult({
            load,
            attempt,
            state: { status: 'error', error: error instanceof Error ? error : new Error('Erro inesperado.') },
          })
        }
      })

    return () => {
      active = false
    }
  }, [load, attempt])

  // Enquanto o resultado guardado não corresponder à requisição atual, o estado é "carregando".
  const isCurrent = result !== null && result.load === load && result.attempt === attempt
  const state: AsyncState<T> = isCurrent ? result.state : LOADING

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  return { state, retry }
}
