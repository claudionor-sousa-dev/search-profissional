import { describe, expect, it } from 'vitest'
import type { ProviderRegistrationData } from '../interfaces/ProviderRegistrationInterface'
import { getEffectiveWhatsapp, validateRegistrationStep } from './registrationValidation'

const STEP = { personal: 0, professional: 1, location: 2, portfolio: 3, review: 4 } as const

/** Cadastro completo e válido; cada teste altera só o que precisa. */
function buildData(overrides: Partial<ProviderRegistrationData> = {}): ProviderRegistrationData {
  return {
    providerType: 'autonomo',
    name: 'Maria da Silva',
    document: '529.982.247-25',
    email: 'maria@exemplo.com',
    phone: '(11) 3456-7890',
    whatsapp: '(11) 91234-5678',
    whatsappSameAsPhone: false,
    password: 'senha123',
    confirmPassword: 'senha123',
    businessName: '',
    categoryId: 'cat-eletricista',
    services: ['Iluminação'],
    description: 'Eletricista com dez anos de experiência em residências.',
    experience: '',
    cep: '13010-000',
    state: 'SP',
    city: 'Campinas',
    neighborhood: '',
    coverage: 'cidade',
    serviceRegion: '',
    profilePhoto: null,
    gallery: [],
    acceptedTerms: true,
    ...overrides,
  }
}

describe('validateRegistrationStep', () => {
  it('não aponta erros quando todas as etapas estão preenchidas corretamente', () => {
    for (const step of Object.values(STEP)) {
      expect(validateRegistrationStep(step, buildData())).toEqual({})
    }
  })

  describe('dados do profissional', () => {
    it('exige os campos obrigatórios', () => {
      const errors = validateRegistrationStep(
        STEP.personal,
        buildData({ name: '', document: '', email: '', phone: '', whatsapp: '', password: '', confirmPassword: '' }),
      )
      expect(errors).toEqual({
        name: 'Informe seu nome completo.',
        document: 'Informe o CPF.',
        email: 'Informe seu e-mail.',
        phone: 'Informe um telefone para contato.',
        whatsapp: 'Informe o número do WhatsApp.',
        password: 'Crie uma senha.',
        confirmPassword: 'Confirme sua senha.',
      })
    })

    it('valida o formato do e-mail', () => {
      expect(validateRegistrationStep(STEP.personal, buildData({ email: 'maria@' })).email).toBe(
        'Informe um e-mail válido, como nome@exemplo.com.',
      )
    })

    it('valida o CPF do autônomo e o CNPJ da empresa', () => {
      expect(validateRegistrationStep(STEP.personal, buildData({ document: '111.111.111-11' })).document).toBe(
        'CPF inválido. Confira os números.',
      )

      const company = { providerType: 'empresa' as const, name: 'Silva Reformas' }
      expect(validateRegistrationStep(STEP.personal, buildData({ ...company, document: '' })).document).toBe('Informe o CNPJ.')
      expect(validateRegistrationStep(STEP.personal, buildData({ ...company, document: '529.982.247-25' })).document).toBe(
        'CNPJ inválido. Confira os números.',
      )
      expect(validateRegistrationStep(STEP.personal, buildData({ ...company, document: '11.222.333/0001-81' })).document).toBeUndefined()
    })

    it('exige senha forte e confirmação igual', () => {
      expect(validateRegistrationStep(STEP.personal, buildData({ password: 'abc', confirmPassword: 'abc' })).password).toBe(
        'A senha não atende aos requisitos abaixo.',
      )
      expect(validateRegistrationStep(STEP.personal, buildData({ confirmPassword: 'outra123' })).confirmPassword).toBe(
        'As senhas não coincidem.',
      )
    })

    it('usa o telefone como WhatsApp quando indicado, exigindo que seja celular', () => {
      const sameAsLandline = buildData({ whatsappSameAsPhone: true, whatsapp: '' })
      expect(getEffectiveWhatsapp(sameAsLandline)).toBe('(11) 3456-7890')
      expect(validateRegistrationStep(STEP.personal, sameAsLandline).whatsapp).toBe(
        'O telefone informado não é um celular. Informe o WhatsApp separadamente.',
      )

      const sameAsMobile = buildData({ whatsappSameAsPhone: true, whatsapp: '', phone: '(11) 98765-4321' })
      expect(validateRegistrationStep(STEP.personal, sameAsMobile).whatsapp).toBeUndefined()
    })
  })

  describe('informações profissionais', () => {
    it('exige categoria, ao menos um serviço e descrição com tamanho mínimo', () => {
      expect(validateRegistrationStep(STEP.professional, buildData({ categoryId: '', services: [], description: '' }))).toEqual({
        categoryId: 'Escolha a categoria principal do seu serviço.',
        services: 'Selecione ou adicione pelo menos um serviço.',
        description: 'Descreva seu trabalho para os clientes.',
      })
      expect(validateRegistrationStep(STEP.professional, buildData({ description: 'Texto curto' })).description).toBe(
        'Escreva pelo menos 30 caracteres (faltam 19).',
      )
    })
  })

  describe('localização', () => {
    it('exige CEP válido, estado, cidade e área de atendimento', () => {
      expect(
        validateRegistrationStep(STEP.location, buildData({ cep: '130', state: '', city: '', coverage: '' })),
      ).toEqual({
        cep: 'CEP inválido. Use o formato 00000-000.',
        state: 'Selecione o estado.',
        city: 'Informe a cidade.',
        coverage: 'Escolha onde você atende.',
      })
    })
  })

  it('não exige fotos', () => {
    expect(validateRegistrationStep(STEP.portfolio, buildData({ profilePhoto: null, gallery: [] }))).toEqual({})
  })

  it('exige o aceite dos termos para concluir', () => {
    expect(validateRegistrationStep(STEP.review, buildData({ acceptedTerms: false }))).toEqual({
      acceptedTerms: 'Para finalizar, aceite os termos de uso e a política de privacidade.',
    })
  })
})
