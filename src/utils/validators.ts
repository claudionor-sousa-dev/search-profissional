import { normalizeCnpj, onlyDigits } from './masks'

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
}

export function isValidCpf(value: string): boolean {
  const digits = onlyDigits(value)
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false

  const checkDigit = (length: number) => {
    let sum = 0
    for (let i = 0; i < length; i++) sum += Number(digits[i]) * (length + 1 - i)
    const rest = (sum * 10) % 11
    return rest === 10 ? 0 : rest
  }
  return checkDigit(9) === Number(digits[9]) && checkDigit(10) === Number(digits[10])
}

/**
 * Valida CNPJ numérico ou alfanumérico (formato adotado pela Receita Federal em 2026):
 * cada caractere vale seu código ASCII menos 48, com os mesmos pesos do cálculo tradicional.
 */
export function isValidCnpj(value: string): boolean {
  const cnpj = normalizeCnpj(value)
  if (!/^[0-9A-Z]{12}\d{2}$/.test(cnpj) || /^(\d)\1{13}$/.test(cnpj)) return false

  const valueOf = (char: string) => char.charCodeAt(0) - 48
  const checkDigit = (length: 12 | 13) => {
    const weights = length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    const sum = weights.reduce((total, weight, i) => total + valueOf(cnpj[i]) * weight, 0)
    const rest = sum % 11
    return rest < 2 ? 0 : 11 - rest
  }
  return checkDigit(12) === Number(cnpj[12]) && checkDigit(13) === Number(cnpj[13])
}

/** Telefone fixo (10 dígitos) ou celular (11 dígitos, começando com 9 após o DDD). */
export function isValidPhone(value: string): boolean {
  const digits = onlyDigits(value)
  if (!/^[1-9]{2}/.test(digits)) return false
  return digits.length === 10 || (digits.length === 11 && digits[2] === '9')
}

/** WhatsApp precisa ser celular: DDD + 9 dígitos começando com 9. */
export function isValidMobile(value: string): boolean {
  const digits = onlyDigits(value)
  return /^[1-9]{2}9\d{8}$/.test(digits)
}

export function isValidCep(value: string): boolean {
  return onlyDigits(value).length === 8
}

export const PASSWORD_RULES = [
  { id: 'length', label: 'Pelo menos 8 caracteres', test: (value: string) => value.length >= 8 },
  { id: 'letter', label: 'Pelo menos uma letra', test: (value: string) => /[A-Za-zÀ-ÿ]/.test(value) },
  { id: 'number', label: 'Pelo menos um número', test: (value: string) => /\d/.test(value) },
] as const

export function isValidPassword(value: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(value))
}

/** E-mail no formato usado para comparação (sem espaços e em minúsculas). */
export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}
