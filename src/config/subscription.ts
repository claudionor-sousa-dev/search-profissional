import type { BadgeTone } from '../components/StatusBadge'
import { SubscriptionStatus, type SubscriptionPlan } from '../interfaces/SubscriptionInterface'

/** Duração do período gratuito, concedido uma única vez por conta. */
export const TRIAL_DAYS = 3

/** Opções de dias extras que o administrador pode conceder. */
export const EXTRA_TRIAL_DAY_OPTIONS = [1, 3, 7, 15, 30]

export const PROFESSIONAL_PLAN: SubscriptionPlan = {
  id: 'profissional-mensal',
  name: 'Plano Profissional',
  priceCents: 1999,
  currency: 'BRL',
  interval: 'month',
  benefits: [
    'Perfil público na plataforma',
    'Divulgação dos serviços',
    'Exibição nas pesquisas',
    'Galeria de fotos dos trabalhos',
    'Contato direto dos clientes pelo WhatsApp',
    'Gerenciamento completo do perfil',
  ],
}

export const SUBSCRIPTION_PLANS: readonly SubscriptionPlan[] = [PROFESSIONAL_PLAN]

export function getPlan(planId: string): SubscriptionPlan {
  return SUBSCRIPTION_PLANS.find((plan) => plan.id === planId) ?? PROFESSIONAL_PLAN
}

export const SUBSCRIPTION_STATUS_META: Record<SubscriptionStatus, { label: string; tone: BadgeTone }> = {
  [SubscriptionStatus.NotStarted]: { label: 'Teste não iniciado', tone: 'neutral' },
  [SubscriptionStatus.Trial]: { label: 'Período gratuito', tone: 'info' },
  [SubscriptionStatus.Active]: { label: 'Ativa', tone: 'success' },
  [SubscriptionStatus.Expired]: { label: 'Vencida', tone: 'danger' },
  [SubscriptionStatus.PendingPayment]: { label: 'Pagamento pendente', tone: 'brand' },
  [SubscriptionStatus.Canceled]: { label: 'Cancelada', tone: 'neutral' },
}

/**
 * Mostra as ferramentas de demonstração (simular a confirmação do gateway e o fim do teste).
 * Existem só porque ainda não há backend; devem ser removidas na integração real.
 */
export const SHOW_SUBSCRIPTION_DEMO_TOOLS = true
