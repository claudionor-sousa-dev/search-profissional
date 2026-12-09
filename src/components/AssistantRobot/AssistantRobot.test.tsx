import { act, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QUICK_QUESTIONS, WELCOME_TEXT } from '../../services/assistant/assistantService'
import { currentPath, mockMediaQuery, renderApp, signIn } from '../../test/test-utils'
import styles from './AssistantRobot.module.scss'

// O robô "digita" por até 1,4 s e espera 0,9 s antes de navegar: o relógio é simulado
// para pular essas pausas sem deixar os testes lentos.
beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

afterEach(() => {
  vi.useRealTimers()
})

/** Avança o relógio simulado (fim da digitação ou da pausa antes de navegar). */
const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
const TYPING_MS = 1500
const NAVIGATION_MS = 1000

function renderRoute(route = '/') {
  return renderApp(route, { advanceTimers: vi.advanceTimersByTime })
}

async function openChat(user: ReturnType<typeof renderRoute>['user']) {
  await user.click(screen.getByRole('button', { name: 'Abrir o assistente virtual' }))
  return screen.getByRole('dialog', { name: 'Assistente Virtual' })
}

const conversation = () => screen.getByRole('log', { name: 'Conversa com o assistente' })

async function ask(user: ReturnType<typeof renderRoute>['user'], question: string) {
  await user.type(screen.getByLabelText('Digite sua pergunta'), `${question}{Enter}`)
  await advance(TYPING_MS)
}

describe('Assistente virtual', () => {
  describe('abertura e fechamento', () => {
    it('abre o chat com a mensagem de boas-vindas e as perguntas rápidas', async () => {
      const { user } = renderRoute()
      const robot = screen.getByRole('button', { name: 'Abrir o assistente virtual' })
      expect(robot).toHaveAttribute('aria-expanded', 'false')

      await openChat(user)

      expect(within(conversation()).getByText(WELCOME_TEXT)).toBeInTheDocument()
      const suggestions = screen.getByRole('group', { name: 'Perguntas sugeridas' })
      expect(within(suggestions).getAllByRole('button').map((button) => button.textContent)).toEqual(
        QUICK_QUESTIONS.map((question) => question.label),
      )
      expect(screen.getByRole('button', { name: 'Minimizar o assistente virtual' })).toHaveAttribute('aria-expanded', 'true')
      expect(screen.getByLabelText('Digite sua pergunta')).toHaveFocus()
    })

    it('minimiza pelo botão do chat e pelo próprio robô', async () => {
      const { user } = renderRoute()

      await openChat(user)
      await user.click(screen.getByRole('button', { name: 'Minimizar assistente' }))
      expect(screen.queryByRole('dialog', { name: 'Assistente Virtual' })).not.toBeInTheDocument()

      await openChat(user)
      await user.click(screen.getByRole('button', { name: 'Minimizar o assistente virtual' }))
      expect(screen.queryByRole('dialog', { name: 'Assistente Virtual' })).not.toBeInTheDocument()
    })

    it('fecha com Esc e devolve o foco ao robô', async () => {
      const { user } = renderRoute()
      await openChat(user)

      await user.keyboard('{Escape}')
      await advance(50)

      expect(screen.queryByRole('dialog', { name: 'Assistente Virtual' })).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Abrir o assistente virtual' })).toHaveFocus()
    })

    it('mantém a conversa ao reabrir', async () => {
      const { user } = renderRoute()
      await openChat(user)
      await ask(user, 'Oi')

      await user.click(screen.getByRole('button', { name: 'Minimizar assistente' }))
      await openChat(user)

      expect(within(conversation()).getByText('Oi')).toBeInTheDocument()
    })

    it('não aparece nas áreas logadas, que têm navegação própria', async () => {
      await signIn('provider')
      renderRoute('/painel')

      await screen.findByRole('heading', { name: 'Olá, Carlos!' })
      expect(screen.queryByRole('button', { name: 'Abrir o assistente virtual' })).not.toBeInTheDocument()
    })
  })

  describe('envio de mensagens', () => {
    it('envia com Enter, mostra que está digitando e responde', async () => {
      const { user } = renderRoute()
      await openChat(user)

      await user.type(screen.getByLabelText('Digite sua pergunta'), 'Quanto custa?{Enter}')

      expect(within(conversation()).getByText('Quanto custa?')).toBeInTheDocument()
      expect(screen.getByLabelText('Digite sua pergunta')).toHaveValue('')
      expect(screen.getByText('Digitando…')).toBeInTheDocument()

      await advance(TYPING_MS)

      expect(within(conversation()).getByText(/plano Profissional por apenas R\$\s19,99 por mês/)).toBeInTheDocument()
      expect(screen.getByText('Online · responde na hora')).toBeInTheDocument()
    })

    it('quebra a linha com Shift + Enter, sem enviar', async () => {
      const { user } = renderRoute()
      await openChat(user)
      const input = screen.getByLabelText('Digite sua pergunta')

      await user.type(input, 'Primeira linha{Shift>}{Enter}{/Shift}segunda linha')

      expect(input).toHaveValue('Primeira linha\nsegunda linha')
      expect(within(conversation()).queryByText(/Primeira linha/)).not.toBeInTheDocument()
    })

    it('não envia mensagens vazias', async () => {
      const { user } = renderRoute()
      await openChat(user)

      expect(screen.getByRole('button', { name: 'Enviar pergunta' })).toBeDisabled()
      await user.type(screen.getByLabelText('Digite sua pergunta'), '   {Enter}')
      expect(within(conversation()).getAllByRole('listitem')).toHaveLength(2) // boas-vindas + sugestões
    })

    it('responde perguntas não reconhecidas e volta a sugerir assuntos', async () => {
      const { user } = renderRoute()
      await openChat(user)

      await ask(user, 'Qual a previsão do tempo?')

      expect(within(conversation()).getByText(/Desculpe, ainda não consegui entender sua pergunta/)).toBeInTheDocument()
      expect(screen.getByRole('group', { name: 'Perguntas sugeridas' })).toBeInTheDocument()
    })
  })

  describe('navegação', () => {
    it('avisa o destino e navega pelo botão de ação, minimizando o chat', async () => {
      const { user } = renderRoute()
      await openChat(user)
      await ask(user, 'Esqueci minha senha')

      await user.click(screen.getByRole('button', { name: 'Recuperar minha senha' }))
      expect(within(conversation()).getByText('Abrindo a recuperação de senha…')).toBeInTheDocument()
      expect(currentPath()).toBe('/')

      await advance(NAVIGATION_MS)

      expect(currentPath()).toBe('/recuperar-senha')
      expect(screen.queryByRole('dialog', { name: 'Assistente Virtual' })).not.toBeInTheDocument()
    })

    it('leva à busca filtrada quando o visitante cita uma categoria', async () => {
      const { user } = renderRoute()
      await openChat(user)
      await advance(50) // categorias carregadas ao abrir o chat

      await ask(user, 'Preciso de um eletricista')
      await user.click(screen.getByRole('button', { name: 'Ver profissionais: Eletricista' }))
      await advance(NAVIGATION_MS)

      expect(currentPath()).toBe('/buscar?categoria=eletricista')
    })

    it('leva ao login, guardando o destino, quando o visitante pede uma área restrita', async () => {
      const { user } = renderRoute()
      await openChat(user)
      await ask(user, 'Como altero meus dados?')

      await user.click(screen.getByRole('button', { name: 'Entrar na minha conta' }))
      await advance(NAVIGATION_MS)

      expect(currentPath()).toBe('/login')
      expect(screen.getByText('Entre na sua conta para continuar.')).toBeInTheDocument()
    })
  })

  describe('perguntas rápidas', () => {
    it.each([
      ['Como faço meu cadastro?', 'Que ótimo! Você pode criar sua conta gratuitamente', '/cadastro'],
      ['Quero encontrar um profissional.', 'Você pode pesquisar profissionais por categoria', '/buscar'],
      ['Já tenho uma conta. Quero entrar.', 'Você já tem uma conta?', '/login'],
    ])('"%s" responde e navega sozinha', async (question, reply, destination) => {
      const { user } = renderRoute()
      await openChat(user)

      await user.click(screen.getByRole('button', { name: question }))
      await advance(TYPING_MS)
      expect(within(conversation()).getByText(new RegExp(reply))).toBeInTheDocument()

      await advance(NAVIGATION_MS * 2)
      expect(currentPath()).toBe(destination)
    })

    it('"Como funciona a assinatura?" só responde, sem sair da página', async () => {
      const { user } = renderRoute()
      await openChat(user)

      await user.click(screen.getByRole('button', { name: 'Como funciona a assinatura?' }))
      await advance(TYPING_MS + NAVIGATION_MS * 2)

      expect(within(conversation()).getByText(/O cadastro é gratuito!/)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Quero divulgar meus serviços' })).toBeInTheDocument()
      expect(currentPath()).toBe('/')
    })
  })

  describe('telas pequenas', () => {
    it('oculta o robô enquanto o chat ocupa a parte de baixo da tela', async () => {
      mockMediaQuery((query) => query.includes('max-width'))
      const { user } = renderRoute()
      const launcher = screen.getByRole('button', { name: 'Abrir o assistente virtual' }).parentElement

      await openChat(user)

      expect(launcher).toHaveClass(styles.hidden)
      // No celular a janela não é posicionada junto ao robô.
      expect(screen.getByRole('dialog', { name: 'Assistente Virtual' }).style.bottom).toBe('')
    })

    it('no computador, posiciona a janela perto do robô e mantém o robô visível', async () => {
      const { user } = renderRoute()
      const launcher = screen.getByRole('button', { name: 'Abrir o assistente virtual' }).parentElement

      await openChat(user)

      expect(launcher).not.toHaveClass(styles.hidden)
      expect(screen.getByRole('dialog', { name: 'Assistente Virtual' }).style.right).not.toBe('')
    })
  })
})
