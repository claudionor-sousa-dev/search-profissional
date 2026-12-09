import { describe, expect, it } from 'vitest'
import type { AssistantIntentId } from '../../interfaces/AssistantInterface'
import { categoriesMock } from '../mocks/categories'
import { detectIntent, findMentionedCategory } from './assistantIntents'

const categories = categoriesMock.filter((category) => category.active)

describe('detectIntent', () => {
  it.each<[string, AssistantIntentId]>([
    // Perguntas rápidas
    ['Quero divulgar meus serviços.', 'register'],
    ['Como faço meu cadastro?', 'register'],
    ['Quero encontrar um profissional.', 'search'],
    ['Como funciona a assinatura?', 'subscription'],
    ['Já tenho uma conta. Quero entrar.', 'login'],
    // Perguntas digitadas livremente (com e sem acentos)
    ['Sou eletricista, como entro como profissional?', 'register'],
    ['Quanto custa?', 'subscription'],
    ['quanto custa o plano mensal', 'subscription'],
    ['Quando começa o período gratuito?', 'trial'],
    ['Esqueci minha senha', 'forgotPassword'],
    ['Como altero as fotos do meu perfil?', 'manageProfile'],
    ['Quero desativar meu perfil', 'manageProfile'],
    ['Como falo com o profissional?', 'contactProfessional'],
    ['Quais categorias vocês têm?', 'categories'],
    ['O que é a plataforma?', 'howItWorks'],
    ['Oi', 'greeting'],
    ['Bom dia!', 'greeting'],
    ['Muito obrigado', 'thanks'],
  ])('"%s" → %s', (question, intent) => {
    expect(detectIntent(question, categories).intent).toBe(intent)
  })

  it('reconhece pedidos por categoria real e direciona para a busca', () => {
    const result = detectIntent('Preciso de um eletricista', categories)
    expect(result.intent).toBe('search')
    expect(result.category?.slug).toBe('eletricista')
  })

  it.each(['Qual a previsão do tempo amanhã?', 'asdfgh', 'Me conte uma piada sobre futebol'])(
    'não reconhece "%s" (resposta padrão)',
    (question) => {
      expect(detectIntent(question, categories).intent).toBe('fallback')
    },
  )
})

describe('findMentionedCategory', () => {
  it('reconhece variações da palavra sem depender de acentos', () => {
    expect(findMentionedCategory('alguém para instalação elétrica', categories)?.slug).toBe('eletricista')
    expect(findMentionedCategory('preciso de pintura na sala', categories)?.slug).toBe('pintor')
  })

  it('não confunde "assistente" com categorias de assistência técnica', () => {
    expect(findMentionedCategory('o que o assistente faz?', categories)).toBeNull()
  })
})
