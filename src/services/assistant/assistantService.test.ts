import { describe, expect, it } from 'vitest'
import { ROUTES } from '../../config/app'
import type { AssistantContext } from '../../interfaces/AssistantInterface'
import { UserRole } from '../../interfaces/UserInterface'
import { categoriesMock } from '../mocks/categories'
import { getAssistantReply, QUICK_QUESTIONS } from './assistantService'

const categories = categoriesMock.filter((category) => category.active)
const visitor: AssistantContext = { role: null, userName: null, categories }
const provider: AssistantContext = { role: UserRole.Provider, userName: 'Carlos Mendes', categories }
const admin: AssistantContext = { role: UserRole.Admin, userName: 'Ana Administradora', categories }

/** Destinos de navegação usados pelo assistente: precisam existir no roteador. */
const KNOWN_ROUTES = new Set<string>([
  ROUTES.home,
  ROUTES.search,
  ROUTES.register,
  ROUTES.login,
  ROUTES.forgotPassword,
  ROUTES.categories,
  ...Object.values(ROUTES.panel),
  ROUTES.admin.root,
  ROUTES.admin.providers,
])

describe('getAssistantReply', () => {
  it('leva o visitante ao cadastro e informa os dias gratuitos', () => {
    const reply = getAssistantReply('Quero divulgar meus serviços.', visitor)
    expect(reply.intent).toBe('register')
    expect(reply.text).toContain('3 dias gratuitos')
    expect(reply.actions[0]).toMatchObject({ to: ROUTES.register })
  })

  it('informa o preço real do plano', () => {
    const reply = getAssistantReply('Quanto custa?', visitor)
    expect(reply.text).toMatch(/R\$\s19,99 por mês/)
  })

  it('leva à busca já filtrada quando o visitante cita uma categoria', () => {
    const reply = getAssistantReply('Preciso de um eletricista', visitor)
    expect(reply.actions[0]).toMatchObject({
      label: 'Ver profissionais: Eletricista',
      to: `${ROUTES.search}?categoria=eletricista`,
    })
  })

  it('envia o visitante ao login guardando o destino quando pede uma área restrita', () => {
    const reply = getAssistantReply('Como altero meus dados?', visitor)
    expect(reply.actions[0]).toMatchObject({ to: ROUTES.login, state: { from: ROUTES.panel.root } })
  })

  it('adapta a resposta para quem já é prestador', () => {
    const register = getAssistantReply('Quero me cadastrar', provider)
    expect(register.text).toContain('Você já tem uma conta de prestador')
    expect(register.actions[0]).toMatchObject({ to: ROUTES.panel.root })

    const price = getAssistantReply('Quanto custa?', provider)
    expect(price.actions[0]).toMatchObject({ label: 'Ver minha assinatura', to: ROUTES.panel.subscription })

    const login = getAssistantReply('Quero entrar', provider)
    expect(login.text).toBe('Você já está conectado como Carlos. Quer ir para o seu painel?')
  })

  it('direciona o administrador ao painel administrativo', () => {
    const reply = getAssistantReply('Como altero os dados do perfil?', admin)
    expect(reply.actions[0]).toMatchObject({ to: ROUTES.admin.providers })
  })

  it('responde perguntas não reconhecidas com a mensagem padrão e sugestões', () => {
    const reply = getAssistantReply('Qual a previsão do tempo?', visitor)
    expect(reply.intent).toBe('fallback')
    expect(reply.text).toBe(
      'Desculpe, ainda não consegui entender sua pergunta. Posso ajudar você com cadastro, login, divulgação de serviços, assinaturas ou pesquisa de profissionais.',
    )
    expect(reply.actions).toEqual([])
    expect(reply.suggestions?.length).toBeGreaterThan(0)
  })

  it('só navega para rotas que existem', () => {
    const questions = [
      ...QUICK_QUESTIONS.map((question) => question.label),
      'Esqueci minha senha',
      'Quais categorias vocês têm?',
      'Como funciona?',
      'Preciso de um encanador',
      'Como falo com o profissional?',
    ]
    for (const context of [visitor, provider, admin]) {
      for (const question of questions) {
        for (const action of getAssistantReply(question, context).actions) {
          expect(KNOWN_ROUTES.has(action.to.split('?')[0]), `${question} → ${action.to}`).toBe(true)
        }
      }
    }
  })
})
