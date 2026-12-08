import type { ProviderRegistrationData } from '../interfaces/ProviderRegistrationInterface'

const SIMULATED_LATENCY_MS = 1200

/**
 * Envio do cadastro do prestador. Ainda não há backend: a função apenas simula
 * a latência de uma requisição. Quando a API existir, só esta função precisará mudar.
 */
export function submitProviderRegistration(data: ProviderRegistrationData): Promise<void> {
  void data
  return new Promise((resolve) => setTimeout(resolve, SIMULATED_LATENCY_MS))
}
