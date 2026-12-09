import { describe, expect, it } from 'vitest'
import {
  isValidCep,
  isValidCnpj,
  isValidCpf,
  isValidEmail,
  isValidMobile,
  isValidPassword,
  isValidPhone,
  normalizeEmail,
} from './validators'

// Documentos fictícios, válidos apenas pelo cálculo dos dígitos verificadores.
const VALID_CPF = '529.982.247-25'
const VALID_CNPJ = '11.222.333/0001-81'
const VALID_ALPHANUMERIC_CNPJ = '12.ABC.345/01DE-35'

describe('isValidEmail', () => {
  it.each(['nome@exemplo.com', 'maria.silva@empresa.com.br', '  contato@site.org  '])('aceita %s', (email) => {
    expect(isValidEmail(email)).toBe(true)
  })

  it.each(['', 'nome', 'nome@', 'nome@exemplo', 'nome@exemplo.c', 'nome @exemplo.com', '@exemplo.com'])(
    'recusa "%s"',
    (email) => {
      expect(isValidEmail(email)).toBe(false)
    },
  )
})

describe('isValidCpf', () => {
  it('aceita CPF válido com ou sem máscara', () => {
    expect(isValidCpf(VALID_CPF)).toBe(true)
    expect(isValidCpf('52998224725')).toBe(true)
  })

  it('recusa dígito verificador errado', () => {
    expect(isValidCpf('529.982.247-24')).toBe(false)
  })

  it('recusa sequências repetidas e tamanhos incorretos', () => {
    expect(isValidCpf('111.111.111-11')).toBe(false)
    expect(isValidCpf('529.982.247')).toBe(false)
    expect(isValidCpf('')).toBe(false)
  })
})

describe('isValidCnpj', () => {
  it('aceita CNPJ numérico válido', () => {
    expect(isValidCnpj(VALID_CNPJ)).toBe(true)
    expect(isValidCnpj('11222333000181')).toBe(true)
  })

  it('aceita o novo CNPJ alfanumérico, inclusive em minúsculas', () => {
    expect(isValidCnpj(VALID_ALPHANUMERIC_CNPJ)).toBe(true)
    expect(isValidCnpj('12.abc.345/01de-35')).toBe(true)
  })

  it('recusa dígitos verificadores errados, sequências repetidas e tamanhos incorretos', () => {
    expect(isValidCnpj('11.222.333/0001-80')).toBe(false)
    expect(isValidCnpj('12.ABC.345/01DE-36')).toBe(false)
    expect(isValidCnpj('00.000.000/0000-00')).toBe(false)
    expect(isValidCnpj('11.222.333/0001')).toBe(false)
  })
})

describe('telefones', () => {
  it('aceita telefone fixo (10 dígitos) e celular (11 dígitos)', () => {
    expect(isValidPhone('(11) 3456-7890')).toBe(true)
    expect(isValidPhone('(11) 91234-5678')).toBe(true)
  })

  it('recusa telefone sem DDD válido ou celular sem o 9 inicial', () => {
    expect(isValidPhone('(01) 3456-7890')).toBe(false)
    expect(isValidPhone('(11) 81234-5678')).toBe(false)
    expect(isValidPhone('3456-7890')).toBe(false)
  })

  it('exige celular para o WhatsApp', () => {
    expect(isValidMobile('(11) 91234-5678')).toBe(true)
    expect(isValidMobile('(11) 3456-7890')).toBe(false)
  })
})

describe('isValidCep', () => {
  it('aceita CEP com 8 dígitos', () => {
    expect(isValidCep('13010-000')).toBe(true)
    expect(isValidCep('1301-000')).toBe(false)
  })
})

describe('isValidPassword', () => {
  it('exige pelo menos 8 caracteres, uma letra e um número', () => {
    expect(isValidPassword('senha123')).toBe(true)
    expect(isValidPassword('abc123')).toBe(false)
    expect(isValidPassword('somenteletras')).toBe(false)
    expect(isValidPassword('12345678')).toBe(false)
  })
})

describe('normalizeEmail', () => {
  it('remove espaços e converte para minúsculas', () => {
    expect(normalizeEmail('  Nome@Exemplo.COM ')).toBe('nome@exemplo.com')
  })
})
