import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { AssistantAction, ChatMessage, QuickQuestion } from '../interfaces/AssistantInterface'
import type { Category } from '../interfaces/CategoryInterface'
import { getAssistantReply, QUICK_QUESTIONS, WELCOME_TEXT } from '../services/assistant/assistantService'
import { getActiveCategories } from '../services/categoryService'
import { createId } from '../utils/crypto'
import { useAuth } from './useAuth'

// Tempo de "digitação" do robô: proporcional ao tamanho da resposta, dentro de limites.
const MIN_TYPING_MS = 550
const MAX_TYPING_MS = 1400
const NAVIGATION_DELAY_MS = 900

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  author: 'assistant',
  text: WELCOME_TEXT,
  suggestions: QUICK_QUESTIONS,
}

interface UseAssistantOptions {
  /** Carrega as categorias quando o chat é aberto pela primeira vez. */
  active: boolean
  /** Chamado ao navegar (ex.: fechar o chat no celular). */
  onNavigate?: () => void
}

/** Conversa do assistente virtual: histórico, respostas locais e navegação. */
export function useAssistant({ active, onNavigate }: UseAssistantOptions) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE])
  const [isTyping, setIsTyping] = useState(false)
  const categoriesRef = useRef<Category[]>([])
  const timersRef = useRef(new Set<number>())

  // Categorias reais da plataforma, para reconhecer pedidos como "preciso de um eletricista".
  useEffect(() => {
    if (!active || categoriesRef.current.length > 0) return
    getActiveCategories()
      .then((categories) => {
        categoriesRef.current = categories
      })
      .catch(() => {
        // Sem categorias, o assistente continua respondendo; só não reconhece nomes de serviços.
      })
  }, [active])

  useEffect(() => {
    const timers = timersRef.current
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const later = useCallback((callback: () => void, delay: number) => {
    const timer = window.setTimeout(() => {
      timersRef.current.delete(timer)
      callback()
    }, delay)
    timersRef.current.add(timer)
  }, [])

  const addMessage = useCallback((message: Omit<ChatMessage, 'id'>) => {
    setMessages((current) => [...current, { ...message, id: createId('m-') }])
  }, [])

  /** Avisa o destino e navega sem recarregar a página. */
  const runAction = useCallback(
    (action: AssistantAction) => {
      addMessage({ author: 'assistant', text: action.announcement })
      later(() => {
        navigate(action.to, action.state ? { state: action.state } : undefined)
        onNavigate?.()
      }, NAVIGATION_DELAY_MS)
    },
    [addMessage, later, navigate, onNavigate],
  )

  const ask = useCallback(
    (text: string, { autoNavigate = false }: { autoNavigate?: boolean } = {}) => {
      const question = text.trim()
      if (!question || isTyping) return

      addMessage({ author: 'user', text: question })
      setIsTyping(true)

      const reply = getAssistantReply(question, {
        role: user?.role ?? null,
        userName: user?.name ?? null,
        categories: categoriesRef.current,
      })
      const typingTime = Math.min(MAX_TYPING_MS, Math.max(MIN_TYPING_MS, reply.text.length * 12))

      later(() => {
        setIsTyping(false)
        addMessage({ author: 'assistant', text: reply.text, actions: reply.actions, suggestions: reply.suggestions })
        const [mainAction] = reply.actions
        if (autoNavigate && mainAction) later(() => runAction(mainAction), NAVIGATION_DELAY_MS)
      }, typingTime)
    },
    [addMessage, isTyping, later, runAction, user],
  )

  const askQuickQuestion = useCallback(
    (question: QuickQuestion) => ask(question.label, { autoNavigate: question.autoNavigate }),
    [ask],
  )

  return { messages, isTyping, ask, askQuickQuestion, runAction }
}
