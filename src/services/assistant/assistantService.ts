import { ROUTES } from '../../config/app'
import { ROLE_HOME } from '../../config/navigation'
import { PROFESSIONAL_PLAN, TRIAL_DAYS } from '../../config/subscription'
import { buildSearchQueryString } from '../../hooks/useSearchFilters'
import type {
  AssistantAction,
  AssistantContext,
  AssistantIntentId,
  AssistantReply,
  QuickQuestion,
} from '../../interfaces/AssistantInterface'
import type { Category } from '../../interfaces/CategoryInterface'
import { UserRole } from '../../interfaces/UserInterface'
import { formatCurrency } from '../../utils/format'
import { getFirstName } from '../../utils/text'
import { detectIntent } from './assistantIntents'

/**
 * Assistente virtual com respostas locais (sem IA externa). As respostas usam
 * apenas rotas que existem e os valores reais do plano, para não contradizer
 * as regras da plataforma. Para trocar por uma IA no futuro, basta substituir
 * `getAssistantReply` mantendo o mesmo formato de resposta.
 */

const PRICE = `${formatCurrency(PROFESSIONAL_PLAN.priceCents)} por mês`

export const ASSISTANT_NAME = 'Assistente Virtual'

export const WELCOME_TEXT =
  'Olá! Sou seu assistente virtual. Estou aqui para ajudar você a encontrar profissionais ou divulgar seus serviços. Como posso ajudar?'

export const QUICK_QUESTIONS: QuickQuestion[] = [
  { id: 'divulgar', label: 'Quero divulgar meus serviços.', autoNavigate: true },
  { id: 'cadastro', label: 'Como faço meu cadastro?', autoNavigate: true },
  { id: 'encontrar', label: 'Quero encontrar um profissional.', autoNavigate: true },
  { id: 'assinatura', label: 'Como funciona a assinatura?', autoNavigate: false },
  { id: 'entrar', label: 'Já tenho uma conta. Quero entrar.', autoNavigate: true },
]

const FALLBACK_SUGGESTIONS = QUICK_QUESTIONS.filter((question) => question.id !== 'cadastro')

// ---------------------------------------------------------------------------
// Ações (destinos reais do React Router)
// ---------------------------------------------------------------------------

const ACTIONS = {
  register: {
    label: 'Fazer meu cadastro',
    to: ROUTES.register,
    icon: 'user',
    announcement: 'Perfeito! Levando você para a página de cadastro…',
  },
  promote: {
    label: 'Quero divulgar meus serviços',
    to: ROUTES.register,
    icon: 'megaphone',
    announcement: 'Ótimo! Levando você para o cadastro de profissionais…',
  },
  login: {
    label: 'Entrar na minha conta',
    to: ROUTES.login,
    icon: 'logIn',
    announcement: 'Abrindo a página de login…',
  },
  forgotPassword: {
    label: 'Recuperar minha senha',
    to: ROUTES.forgotPassword,
    icon: 'lock',
    announcement: 'Abrindo a recuperação de senha…',
  },
  search: {
    label: 'Encontrar profissionais',
    to: ROUTES.search,
    icon: 'search',
    announcement: 'Abrindo a pesquisa de profissionais…',
  },
  categories: {
    label: 'Ver categorias',
    to: ROUTES.categories,
    icon: 'layoutGrid',
    announcement: 'Mostrando as categorias na página inicial…',
  },
} satisfies Record<string, AssistantAction>

function categoryAction(category: Category): AssistantAction {
  return {
    label: `Ver profissionais: ${category.name}`,
    to: `${ROUTES.search}${buildSearchQueryString({ categorySlug: category.slug })}`,
    icon: 'search',
    announcement: `Buscando profissionais de ${category.name}…`,
  }
}

/** Painel do usuário conectado (cada perfil tem o seu). */
function homeAction(role: UserRole): AssistantAction {
  return role === UserRole.Admin
    ? { label: 'Ir para o painel administrativo', to: ROLE_HOME[role], icon: 'shield', announcement: 'Abrindo o painel administrativo…' }
    : { label: 'Acessar meu painel', to: ROLE_HOME[role], icon: 'layoutGrid', announcement: 'Abrindo o seu painel…' }
}

/**
 * Área restrita do prestador. Sem login, leva ao login guardando o destino:
 * depois de entrar, o fluxo de redirecionamento existente leva o prestador até lá.
 */
function providerAreaAction(context: AssistantContext, to: string, label: string, announcement: string): AssistantAction {
  if (context.role === UserRole.Provider) return { label, to, icon: 'layoutGrid', announcement }
  return {
    label: 'Entrar na minha conta',
    to: ROUTES.login,
    icon: 'logIn',
    state: { from: to },
    announcement: 'Essa área é exclusiva para prestadores. Abrindo o login: depois de entrar, você segue direto para lá…',
  }
}

// ---------------------------------------------------------------------------
// Respostas
// ---------------------------------------------------------------------------

type ReplyBuilder = (context: AssistantContext, category: Category | null) => Omit<AssistantReply, 'intent'>

const REPLIES: Record<AssistantIntentId, ReplyBuilder> = {
  greeting: (context) => ({
    text: `Olá${context.userName ? `, ${getFirstName(context.userName)}` : ''}! Como posso ajudar você hoje?`,
    actions: [],
    suggestions: QUICK_QUESTIONS,
  }),

  thanks: () => ({
    text: 'Por nada! Se precisar de mais alguma coisa, é só me chamar.',
    actions: [],
  }),

  register: (context) => {
    if (context.role === UserRole.Provider) {
      return {
        text: 'Você já tem uma conta de prestador! Pelo seu painel você gerencia seus dados, serviços, fotos e a divulgação do perfil.',
        actions: [homeAction(UserRole.Provider)],
      }
    }
    if (context.role === UserRole.Admin) {
      return {
        text: 'Você está conectado como administrador. Para criar uma conta de prestador, saia da conta atual e faça o cadastro.',
        actions: [homeAction(UserRole.Admin)],
      }
    }
    return {
      text: `Que ótimo! Você pode criar sua conta gratuitamente e começar a cadastrar seus serviços. Além disso, terá ${TRIAL_DAYS} dias gratuitos para divulgar seu perfil!`,
      actions: [ACTIONS.register],
    }
  },

  login: (context) =>
    context.role && context.userName
      ? {
          text: `Você já está conectado como ${getFirstName(context.userName)}. Quer ir para o seu painel?`,
          actions: [homeAction(context.role)],
        }
      : {
          text: 'Você já tem uma conta? Acesse sua área para gerenciar seu perfil e seus serviços.',
          actions: [ACTIONS.login],
        },

  forgotPassword: (context) =>
    context.role === UserRole.Provider
      ? {
          text: 'Você pode alterar sua senha em Configurações, no seu painel de prestador.',
          actions: [{ label: 'Abrir configurações', to: ROUTES.panel.settings, icon: 'settings', announcement: 'Abrindo as configurações do seu painel…' }],
        }
      : {
          text: 'Sem problemas! Informe o e-mail da sua conta na página de recuperação de senha e siga as instruções para criar uma nova senha.',
          actions: [ACTIONS.forgotPassword],
        },

  search: (_context, category) =>
    category
      ? {
          text: `Temos a categoria ${category.name}! Veja os profissionais disponíveis e filtre pela sua cidade para encontrar quem atende perto de você.`,
          actions: [categoryAction(category), ACTIONS.search],
        }
      : {
          text: 'Você pode pesquisar profissionais por categoria e localização para encontrar quem oferece o serviço que precisa.',
          actions: [ACTIONS.search],
        },

  categories: (context) => {
    const names = context.categories.map((category) => category.name)
    return {
      text: names.length
        ? `Hoje você encontra profissionais nestas categorias: ${names.join(', ')}.`
        : 'Você encontra as categorias de serviços na página inicial.',
      actions: [ACTIONS.categories, ACTIONS.search],
    }
  },

  subscription: (context) => ({
    text: `O cadastro é gratuito! Você ainda tem ${TRIAL_DAYS} dias para experimentar a divulgação dos seus serviços. Depois, pode continuar com o plano Profissional por apenas ${PRICE}.`,
    actions: subscriptionActions(context),
  }),

  trial: (context) => ({
    text: `O período gratuito de ${TRIAL_DAYS} dias começa quando você ativa seu perfil pela primeira vez, e não no cadastro. Assim, você pode preencher tudo com calma antes. Ele vale uma única vez por conta. Depois, o perfil continua público com o plano Profissional, por ${PRICE}.`,
    actions: subscriptionActions(context),
  }),

  manageProfile: (context) => {
    if (context.role === UserRole.Admin) {
      return {
        text: 'Como administrador, você gerencia os cadastros dos prestadores no painel administrativo.',
        actions: [{ label: 'Gerenciar prestadores', to: ROUTES.admin.providers, icon: 'briefcase', announcement: 'Abrindo a lista de prestadores…' }],
      }
    }
    const signedOut = context.role === null
    return {
      text: `Você pode gerenciar seus dados, serviços e fotos acessando seu painel de prestador.${signedOut ? ' Para isso, entre na sua conta.' : ''}`,
      actions: [
        providerAreaAction(context, ROUTES.panel.root, 'Acessar meu painel', 'Abrindo o seu painel…'),
        ...(signedOut ? [ACTIONS.register] : []),
      ],
    }
  },

  contactProfessional: () => ({
    text: 'Abra o perfil do profissional e use o botão "Conversar no WhatsApp" para falar diretamente com ele, sem intermediários.',
    actions: [ACTIONS.search],
  }),

  howItWorks: (context) => ({
    text: `A plataforma conecta quem precisa de um serviço a profissionais da sua região. Clientes pesquisam por categoria e cidade e falam com o profissional pelo WhatsApp. Profissionais se cadastram gratuitamente e têm ${TRIAL_DAYS} dias grátis de divulgação.`,
    actions: context.role ? [ACTIONS.search] : [ACTIONS.search, ACTIONS.promote],
  }),

  fallback: () => ({
    text: 'Desculpe, ainda não consegui entender sua pergunta. Posso ajudar você com cadastro, login, divulgação de serviços, assinaturas ou pesquisa de profissionais.',
    actions: [],
    suggestions: FALLBACK_SUGGESTIONS,
  }),
}

function subscriptionActions(context: AssistantContext): AssistantAction[] {
  if (context.role === UserRole.Provider) {
    return [{ label: 'Ver minha assinatura', to: ROUTES.panel.subscription, icon: 'creditCard', announcement: 'Abrindo a sua assinatura…' }]
  }
  if (context.role === UserRole.Admin) return []
  return [ACTIONS.promote]
}

/** Interpreta a pergunta e monta a resposta (texto, ações e sugestões). */
export function getAssistantReply(question: string, context: AssistantContext): AssistantReply {
  const { intent, category } = detectIntent(question, context.categories)
  return { intent, ...REPLIES[intent](context, category) }
}
