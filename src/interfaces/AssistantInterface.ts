import type { IconName } from '../components/Icon'
import type { Category } from './CategoryInterface'
import type { UserRole } from './UserInterface'

/** Assuntos que o assistente reconhece. */
export type AssistantIntentId =
  | 'greeting'
  | 'thanks'
  | 'register'
  | 'login'
  | 'forgotPassword'
  | 'search'
  | 'categories'
  | 'subscription'
  | 'trial'
  | 'manageProfile'
  | 'contactProfessional'
  | 'howItWorks'
  | 'fallback'

/** Botão de ação dentro de uma resposta (sempre aponta para uma rota existente). */
export interface AssistantAction {
  label: string
  to: string
  icon?: IconName
  /** Estado da navegação (ex.: `from` para voltar à página após o login). */
  state?: { from: string }
  /** Mensagem exibida antes de navegar (ex.: "Levando você para o cadastro…"). */
  announcement: string
}

/** Pergunta rápida sugerida ao visitante. */
export interface QuickQuestion {
  id: string
  label: string
  /** Ao escolher a sugestão, navega sozinho após responder (quando há destino). */
  autoNavigate: boolean
}

export type ChatAuthor = 'user' | 'assistant'

export interface ChatMessage {
  id: string
  author: ChatAuthor
  text: string
  actions?: AssistantAction[]
  /** Sugestões exibidas logo abaixo da mensagem. */
  suggestions?: QuickQuestion[]
}

/** O que o assistente sabe sobre o visitante e a plataforma no momento da pergunta. */
export interface AssistantContext {
  role: UserRole | null
  userName: string | null
  categories: Category[]
}

export interface AssistantReply {
  intent: AssistantIntentId
  text: string
  actions: AssistantAction[]
  suggestions?: QuickQuestion[]
}
