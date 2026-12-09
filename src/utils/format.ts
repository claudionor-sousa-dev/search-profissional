import type { Location, ProviderType } from '../interfaces/ProfessionalInterface'

export function formatLocation(location: Location): string {
  return `${location.city} - ${location.state}`
}

/** Formata um número brasileiro com DDI (ex.: 5511900000001) para exibição. */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^55/, '')
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  }
  return phone
}

export function formatProviderType(type: ProviderType): string {
  return type === 'empresa' ? 'Empresa' : 'Profissional autônomo'
}

export function formatExperience(years: number): string {
  return years === 1 ? '1 ano de experiência' : `${years} anos de experiência`
}

const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Formata um valor em centavos como moeda (ex.: 1999 → "R$ 19,99"). */
export function formatCurrency(cents: number): string {
  return currencyFormatter.format(cents / 100)
}
