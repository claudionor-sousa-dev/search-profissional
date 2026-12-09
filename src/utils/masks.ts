export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

/** 000.000.000-00 */
export function maskCpf(value: string): string {
  return onlyDigits(value)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

/** Mantém só letras e números em maiúsculas (o CNPJ pode ser alfanumérico desde 2026). */
export function normalizeCnpj(value: string): string {
  return value.toUpperCase().replace(/[^0-9A-Z]/g, '')
}

/** 00.000.000/0000-00 — aceita letras nas 12 primeiras posições (CNPJ alfanumérico). */
export function maskCnpj(value: string): string {
  const raw = normalizeCnpj(value)
  // As duas últimas posições (dígitos verificadores) são sempre numéricas.
  const base = raw.slice(0, 12)
  const check = onlyDigits(raw.slice(12)).slice(0, 2)
  return (base + check)
    .replace(/^(\w{2})(\w)/, '$1.$2')
    .replace(/^(\w{2})\.(\w{3})(\w)/, '$1.$2.$3')
    .replace(/\.(\w{3})(\w)/, '.$1/$2')
    .replace(/(\w{4})(\d{1,2})$/, '$1-$2')
}

/** (00) 00000-0000 ou (00) 0000-0000 */
export function maskPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11)
  if (digits.length <= 2) return digits.length ? `(${digits}` : ''
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

/** 00000-000 */
export function maskCep(value: string): string {
  return onlyDigits(value)
    .slice(0, 8)
    .replace(/(\d{5})(\d)/, '$1-$2')
}

/** Converte um telefone digitado para o formato guardado: só dígitos, com DDI 55. */
export function toStoredPhone(value: string): string {
  const digits = onlyDigits(value).replace(/^55(?=\d{10,11}$)/, '')
  return digits ? `55${digits}` : ''
}
