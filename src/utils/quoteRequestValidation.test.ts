import { describe, expect, it } from 'vitest'
import type { QuoteRequestFormValues } from '../interfaces/QuoteRequestInterface'
import { EMPTY_QUOTE_REQUEST, normalizeQuoteRequest, validateQuoteRequest } from './quoteRequestValidation'

const VALID: QuoteRequestFormValues = {
  clientName: 'Cliente Teste',
  serviceName: 'Instalação de chuveiros e tomadas',
  description: 'Preciso trocar o chuveiro do banheiro e instalar duas tomadas.',
  city: 'São Paulo',
  neighborhood: 'Centro',
  phone: '',
  whatsapp: '(11) 98765-4321',
  deadline: 'esta-semana',
}

describe('validateQuoteRequest', () => {
  it('aceita um pedido completo, com o telefone fixo opcional', () => {
    expect(validateQuoteRequest(VALID)).toEqual({})
    expect(validateQuoteRequest({ ...VALID, phone: '(11) 3333-4444' })).toEqual({})
  })

  it('aponta todos os campos obrigatórios vazios', () => {
    expect(validateQuoteRequest(EMPTY_QUOTE_REQUEST)).toEqual({
      clientName: 'Informe seu nome.',
      serviceName: 'Escolha o serviço desejado.',
      description: 'Descreva o que você precisa (pelo menos 20 caracteres).',
      city: 'Informe a cidade.',
      neighborhood: 'Informe o bairro.',
      whatsapp: 'Informe um celular válido com DDD.',
      deadline: 'Escolha o prazo desejado.',
    })
  })

  it('valida o formato do telefone, do WhatsApp e o tamanho da descrição', () => {
    expect(validateQuoteRequest({ ...VALID, phone: '1234' }).phone).toBe('Informe um telefone válido com DDD.')
    expect(validateQuoteRequest({ ...VALID, whatsapp: '(11) 3333-4444' }).whatsapp).toBe('Informe um celular válido com DDD.')
    expect(validateQuoteRequest({ ...VALID, description: '  curto demais  ' }).description).toMatch(/pelo menos 20/)
    expect(validateQuoteRequest({ ...VALID, description: 'a'.repeat(1001) }).description).toBe('Use no máximo 1000 caracteres.')
  })
})

describe('normalizeQuoteRequest', () => {
  it('remove espaços extras e guarda os telefones só com dígitos e DDI', () => {
    expect(
      normalizeQuoteRequest({ ...VALID, deadline: 'urgente', clientName: '  Cliente   Teste ', phone: '(11) 3333-4444' }),
    ).toMatchObject({ clientName: 'Cliente Teste', phone: '551133334444', whatsapp: '5511987654321', deadline: 'urgente' })
    expect(normalizeQuoteRequest({ ...VALID, deadline: 'urgente' }).phone).toBe('')
  })
})
