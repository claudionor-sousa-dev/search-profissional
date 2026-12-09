export type PaymentStatus = 'pending' | 'approved' | 'refused'

/** Gateways previstos. "mock" é a simulação local de demonstração. */
export type PaymentGatewayId = 'mock' | 'mercado-pago' | 'stripe'

/**
 * Pagamento registrado pela plataforma. Nunca guarda dados de cartão:
 * esses dados ficam apenas no gateway, que devolve uma referência.
 */
export interface Payment {
  id: string
  providerId: string
  planId: string
  amountCents: number
  status: PaymentStatus
  gateway: PaymentGatewayId
  /** Identificador da cobrança no gateway. */
  gatewayReference: string
  createdAt: string
  /** Data da confirmação ou recusa informada pelo gateway. */
  resolvedAt: string | null
  /** Período coberto, preenchido quando o pagamento é aprovado. */
  periodStart: string | null
  periodEnd: string | null
}

export interface CheckoutRequest {
  providerId: string
  planId: string
  amountCents: number
  description: string
}

/** Resposta ao iniciar uma assinatura: o pagamento ainda NÃO está aprovado. */
export interface CheckoutSession {
  paymentId: string
  status: 'pending'
  /** Página de pagamento do gateway (nula na simulação local). */
  checkoutUrl: string | null
}

/** Notificação enviada pelo gateway (webhook) com o resultado da cobrança. */
export interface PaymentWebhookEvent {
  gateway: PaymentGatewayId
  gatewayReference: string
  status: Exclude<PaymentStatus, 'pending'>
  occurredAt: string
}

/**
 * Contrato que cada integração de pagamento deve cumprir (Mercado Pago, Stripe…).
 * Implementações reais rodam no backend, que guarda as credenciais do gateway.
 */
export interface PaymentGateway {
  readonly id: PaymentGatewayId
  /** Cria a cobrança no gateway e devolve a referência e a página de pagamento. */
  createCharge(request: CheckoutRequest): { gatewayReference: string; checkoutUrl: string | null }
}

