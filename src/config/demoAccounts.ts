/**
 * Contas fictícias para testar os níveis de acesso — somente demonstração local.
 * A base simulada guarda apenas o hash das senhas (ver utils/crypto.ts).
 */
export const DEMO_ACCOUNTS = {
  provider: { email: 'prestador@teste.com', password: '123456', label: 'Prestador' },
  admin: { email: 'admin@teste.com', password: 'admin123', label: 'Administrador' },
} as const
