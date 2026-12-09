/** Simula a latência de uma requisição e devolve uma cópia dos dados (como faria uma API). */
export function simulateRequest<T>(produce: () => T, latencyMs = 350): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(structuredClone(produce()))
      } catch (error) {
        reject(error instanceof Error ? error : new Error('Erro inesperado.'))
      }
    }, latencyMs)
  })
}
