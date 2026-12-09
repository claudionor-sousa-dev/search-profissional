import { describe, expect, it } from 'vitest'
import { formatCurrency, formatExperience, formatLocation, formatPhone, formatProviderType } from './format'

describe('format', () => {
  it('formata telefones com e sem DDI, celular e fixo', () => {
    expect(formatPhone('5511900000001')).toBe('(11) 90000-0001')
    expect(formatPhone('1133334444')).toBe('(11) 3333-4444')
    expect(formatPhone('123')).toBe('123')
  })

  it('formata localização, tipo de prestador, experiência e moeda', () => {
    expect(formatLocation({ city: 'Campinas', state: 'SP' })).toBe('Campinas - SP')
    expect(formatProviderType('empresa')).toBe('Empresa')
    expect(formatProviderType('autonomo')).toBe('Profissional autônomo')
    expect(formatExperience(1)).toBe('1 ano de experiência')
    expect(formatExperience(8)).toBe('8 anos de experiência')
    expect(formatCurrency(1999).replace(/\s/g, ' ')).toBe('R$ 19,99')
  })
})
