import type { Payment } from './PaymentInterface'

/**
 * Situação da assinatura. Objeto constante (em vez de enum) por causa da opção
 * `erasableSyntaxOnly` do TypeScript; o uso é o mesmo: SubscriptionStatus.Trial.
 */
export const SubscriptionStatus = {
  /** Cadastro feito, mas o perfil ainda não foi ativado: o período gratuito está disponível. */
  NotStarted: 'not_started',
  /** Período gratuito em andamento. */
  Trial: 'trial',
  /** Assinatura paga e dentro da vigência. */
  Active: 'active',
  /** Período gratuito encerrado ou assinatura vencida. */
  Expired: 'expired',
  /** Pagamento aguardando confirmação do gateway. */
  PendingPayment: 'pending_payment',
  /** Assinatura cancelada (vale até o fim do período já pago). */
  Canceled: 'canceled',
} as const

export type SubscriptionStatus = (typeof SubscriptionStatus)[keyof typeof SubscriptionStatus]

export type BillingInterval = 'month'

export interface SubscriptionPlan {
  id: string
  name: string
  /** Valor em centavos, para evitar erros de arredondamento. */
  priceCents: number
  currency: 'BRL'
  interval: BillingInterval
  benefits: string[]
}

/**
 * Assinatura de um prestador (uma por cadastro). Todas as datas são ISO 8601 com horário:
 * o vencimento é controlado por data e hora, não apenas pelo dia.
 */
export interface Subscription {
  providerId: string
  planId: string
  status: SubscriptionStatus
  /** Início do período gratuito (primeira ativação do perfil). Nulo = ainda não usado. */
  trialStartedAt: string | null
  trialEndsAt: string | null
  /** Início da primeira assinatura paga. */
  startedAt: string | null
  /** Início e fim do período pago vigente (o fim é o vencimento). */
  currentPeriodStart: string | null
  currentPeriodEnd: string | null
  lastPaymentAt: string | null
  canceledAt: string | null
  /** Pagamento em análise no gateway, se houver. */
  pendingPaymentId: string | null
  updatedAt: string
}

export type SubscriptionEventType =
  | 'trial_started'
  | 'trial_extended'
  | 'checkout_started'
  | 'payment_confirmed'
  | 'payment_refused'
  | 'canceled'
  | 'resumed'
  | 'expired'

/** Registro das mudanças da assinatura (auditoria). */
export interface SubscriptionEvent {
  id: string
  providerId: string
  type: SubscriptionEventType
  description: string
  /** Quem fez a ação. Nulo = o próprio sistema (ex.: vencimento automático). */
  actorId: string | null
  actorName: string
  createdAt: string
}

/** Situação calculada para exibição (o backend fará o mesmo cálculo). */
export interface SubscriptionAccess {
  status: SubscriptionStatus
  /** Pode manter o perfil público ativo agora. */
  canPublish: boolean
  /** Ainda pode iniciar o período gratuito (nunca o usou). */
  trialAvailable: boolean
  /** Dias restantes do período gratuito, arredondados para cima. Nulo fora do período. */
  trialDaysLeft: number | null
  /** Data em que o acesso atual termina (fim do teste ou vencimento). */
  accessEndsAt: string | null
}

export type SubscriptionStatusFilter = 'todas' | SubscriptionStatus

export interface SubscriptionListFilters {
  /** Busca por nome ou e-mail do prestador. */
  query: string
  status: SubscriptionStatusFilter
}

/** Linha da lista de assinaturas do administrador. */
export interface SubscriptionListItem {
  providerId: string
  providerName: string
  providerEmail: string
  photoUrl: string | null
  profileActive: boolean
  /** Situação calculada pelo servidor no momento da consulta. */
  status: SubscriptionStatus
  subscription: Subscription
}

/** Assinatura do prestador autenticado, com o plano e o histórico de pagamentos. */
export interface MySubscriptionData {
  subscription: Subscription
  plan: SubscriptionPlan
  payments: Payment[]
}

/** Consulta completa de uma assinatura pelo administrador. */
export interface SubscriptionDetail extends MySubscriptionData {
  events: SubscriptionEvent[]
}

export interface SubscriptionStats {
  activeSubscriptions: number
  trialProviders: number
  expiredSubscriptions: number
  pendingPayments: number
  /** Receita mensal recorrente estimada, em centavos (assinaturas ativas que serão renovadas). */
  monthlyRecurringRevenueCents: number
}
