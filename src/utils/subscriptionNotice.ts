import type { IconName } from '../components/Icon'
import type { NoticeTone } from '../components/NoticeBanner'
import { TRIAL_DAYS } from '../config/subscription'
import { SubscriptionStatus, type Subscription, type SubscriptionAccess, type SubscriptionPlan } from '../interfaces/SubscriptionInterface'
import { formatDate } from './date'
import { formatCurrency } from './format'
import { formatDaysLeft } from './subscription'

export interface SubscriptionNotice {
  tone: NoticeTone
  icon: IconName
  title: string
  message: string
  /** Ação sugerida: contratar o plano ou ativar o perfil. */
  action: 'subscribe' | 'activate' | null
}

interface NoticeInput {
  subscription: Subscription
  access: SubscriptionAccess
  plan: SubscriptionPlan
  profileActive: boolean
}

/** Aviso exibido no painel do prestador conforme a situação da assinatura. */
export function getSubscriptionNotice({ subscription, access, plan, profileActive }: NoticeInput): SubscriptionNotice {
  const price = `${formatCurrency(plan.priceCents)}/mês`

  switch (access.status) {
    case SubscriptionStatus.NotStarted:
      return {
        tone: 'brand',
        icon: 'sparkles',
        title: 'Seu perfil ainda não está público',
        message: `Preencha suas informações com calma. Quando ativar o perfil, você terá ${TRIAL_DAYS} dias gratuitos para divulgar seus serviços.`,
        action: 'activate',
      }
    case SubscriptionStatus.Trial: {
      const days = access.trialDaysLeft ?? 0
      if (days <= 1) {
        return {
          tone: 'brand',
          icon: 'hourglass',
          title: 'Último dia do período gratuito',
          message: `Seu período gratuito está chegando ao fim. Assine por ${price} para continuar recebendo clientes.`,
          action: 'subscribe',
        }
      }
      return {
        tone: 'info',
        icon: 'clock',
        title: 'Período gratuito em andamento',
        message: `Você está aproveitando seu período gratuito! ${formatDaysLeft(days)} para continuar divulgando seus serviços.`,
        action: 'subscribe',
      }
    }
    case SubscriptionStatus.PendingPayment:
      return {
        tone: 'info',
        icon: 'hourglass',
        title: 'Pagamento em análise',
        message: 'Recebemos seu pedido de assinatura. Assim que o pagamento for confirmado, seu plano será ativado.',
        action: null,
      }
    case SubscriptionStatus.Active:
      return {
        tone: 'success',
        icon: 'check',
        title: 'Assinatura ativa',
        message: profileActive
          ? 'Sua assinatura está ativa! Seu perfil está disponível para os clientes.'
          : 'Sua assinatura está ativa. Ative seu perfil para voltar a aparecer para os clientes.',
        action: profileActive ? null : 'activate',
      }
    case SubscriptionStatus.Canceled:
      return {
        tone: 'info',
        icon: 'calendar',
        title: 'Renovação cancelada',
        message: `Seu perfil continua disponível até ${subscription.currentPeriodEnd ? formatDate(subscription.currentPeriodEnd) : 'o vencimento'}. Depois disso, será desativado.`,
        action: null,
      }
    case SubscriptionStatus.Expired:
      return subscription.startedAt
        ? {
            tone: 'danger',
            icon: 'alert',
            title: 'Assinatura vencida',
            message: `Sua assinatura venceu e seu perfil foi ocultado. Renove por ${price} para voltar a divulgar seus serviços.`,
            action: 'subscribe',
          }
        : {
            tone: 'danger',
            icon: 'alert',
            title: 'Período gratuito encerrado',
            message: 'Seu período gratuito terminou. Contrate um plano para voltar a divulgar seus serviços.',
            action: 'subscribe',
          }
  }
}
