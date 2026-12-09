/**
 * Hash SHA-256 da senha, usado apenas pela autenticação simulada para não guardar
 * senhas em texto puro. NÃO é segurança de produção: no backend, use um algoritmo
 * próprio para senhas (bcrypt, scrypt ou Argon2) com salt individual.
 */
const DEMO_SALT = 'achei-demo::'

export async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(DEMO_SALT + password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Identificador aleatório (ids e tokens da simulação). */
export function createId(prefix = ''): string {
  return `${prefix}${crypto.randomUUID()}`
}
