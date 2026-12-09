import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '../../../../../components/Button'
import { PaymentHistory } from '../../../../../components/PaymentHistory'
import { SectionCard } from '../../../../../components/SectionCard'
import { Skeleton } from '../../../../../components/Skeleton'
import { SubscriptionStatusBadge } from '../../../../../components/SubscriptionStatusBadge'
import { TrialIndicator } from '../../../../../components/TrialIndicator'
import { useRemoteData } from '../../../../../hooks/useRemoteData'
import { showToast } from '../../../../../hooks/useToast'
import { getErrorMessage } from '../../../../../services/errors'
import { getSubscriptionDetail, grantExtraTrialDays } from '../../../../../services/subscriptionService'
import { formatDateTime } from '../../../../../utils/date'
import { formatCurrency } from '../../../../../utils/format'
import { getSubscriptionAccess } from '../../../../../utils/subscription'
import { pluralize } from '../../../../../utils/text'
import { GrantTrialDialog } from '../GrantTrialDialog'
import styles from './ProviderSubscriptionPanel.module.scss'

interface ProviderSubscriptionPanelProps {
  providerId: string
  providerName: string
  /** Muda quando o cadastro é alterado (ex.: ativação), para recarregar a assinatura. */
  refreshKey: string
  /** Avisa que a assinatura mudou (o cadastro pode precisar ser recarregado). */
  onChange: () => void
}

function formatOptional(iso: string | null): string {
  return iso ? formatDateTime(iso) : '—'
}

/** Situação da assinatura, pagamentos e histórico de um prestador (visão do administrador). */
export function ProviderSubscriptionPanel({ providerId, providerName, refreshKey, onChange }: ProviderSubscriptionPanelProps) {
  const load = useCallback(() => getSubscriptionDetail(providerId), [providerId])
  const { state, data, reload, setData } = useRemoteData(load)
  const loadedKey = useRef(refreshKey)

  // Links com #assinatura (lista de assinaturas): rola até aqui quando os dados chegam.
  const { hash } = useLocation()
  const hasData = data !== null
  useEffect(() => {
    if (hasData && hash === '#assinatura') document.getElementById('assinatura')?.scrollIntoView({ block: 'start' })
  }, [hasData, hash])

  // O cadastro mudou (ex.: ativação que iniciou o teste): busca a assinatura de novo, em segundo plano.
  useEffect(() => {
    if (loadedKey.current === refreshKey) return
    loadedKey.current = refreshKey
    reload()
  }, [refreshKey, reload])
  const [granting, setGranting] = useState(false)

  async function grant(days: number, reason: string) {
    try {
      setData(await grantExtraTrialDays(providerId, days, reason))
      showToast(`${pluralize(days, 'dia gratuito concedido', 'dias gratuitos concedidos')} a ${providerName}.`)
      onChange()
      return true
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
      return false
    }
  }

  if (state.status === 'loading') {
    return (
      <SectionCard title="Assinatura">
        <Skeleton height={160} />
      </SectionCard>
    )
  }
  if (state.status === 'error' || !data) {
    return (
      <SectionCard title="Assinatura">
        <p className={styles.error}>
          {state.status === 'error' ? getErrorMessage(state.error) : 'Não foi possível carregar a assinatura.'}{' '}
          <Button variant="ghost" size="sm" onClick={reload}>
            Tentar novamente
          </Button>
        </p>
      </SectionCard>
    )
  }

  const { subscription, plan, payments, events } = data
  const access = getSubscriptionAccess(subscription)
  const approvedTotal = payments.filter((payment) => payment.status === 'approved').reduce((sum, payment) => sum + payment.amountCents, 0)
  const canGrant = subscription.trialStartedAt !== null

  return (
    <SectionCard
      id="assinatura"
      title="Assinatura"
      description={`${plan.name} · ${formatCurrency(plan.priceCents)}/mês`}
      actions={<SubscriptionStatusBadge status={access.status} />}
      className={styles.card}
    >
      <div className={styles.content}>
        {access.trialDaysLeft !== null && subscription.trialStartedAt && subscription.trialEndsAt && (
          <div className={styles.trial}>
            <TrialIndicator startedAt={subscription.trialStartedAt} endsAt={subscription.trialEndsAt} compact />
          </div>
        )}

        <dl className={styles.details}>
          <div>
            <dt>Início do teste</dt>
            <dd>{formatOptional(subscription.trialStartedAt)}</dd>
          </div>
          <div>
            <dt>Fim do teste</dt>
            <dd>{formatOptional(subscription.trialEndsAt)}</dd>
          </div>
          <div>
            <dt>Início da assinatura</dt>
            <dd>{formatOptional(subscription.startedAt)}</dd>
          </div>
          <div>
            <dt>Vencimento</dt>
            <dd>{formatOptional(subscription.currentPeriodEnd)}</dd>
          </div>
          <div>
            <dt>Último pagamento</dt>
            <dd>{formatOptional(subscription.lastPaymentAt)}</dd>
          </div>
          <div>
            <dt>Total recebido</dt>
            <dd>{formatCurrency(approvedTotal)}</dd>
          </div>
        </dl>

        <div className={styles.grant}>
          <Button variant="secondary" size="sm" icon="calendar" disabled={!canGrant} onClick={() => setGranting(true)}>
            Conceder dias gratuitos
          </Button>
          {!canGrant && <p>O período gratuito começa quando o perfil é ativado pela primeira vez.</p>}
        </div>

        <section aria-labelledby="admin-payments-title">
          <h3 id="admin-payments-title" className={styles.subtitle}>
            Pagamentos
          </h3>
          <PaymentHistory payments={payments} showGateway />
        </section>

        <section aria-labelledby="admin-events-title">
          <h3 id="admin-events-title" className={styles.subtitle}>
            Histórico da assinatura
          </h3>
          {events.length === 0 ? (
            <p className={styles.empty}>Nenhum registro ainda.</p>
          ) : (
            <ol className={styles.events}>
              {events.map((event) => (
                <li key={event.id}>
                  <span className={styles.eventText}>{event.description}</span>
                  <span className={styles.eventMeta}>
                    {formatDateTime(event.createdAt)} · {event.actorName}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <GrantTrialDialog open={granting} providerName={providerName} onClose={() => setGranting(false)} onSubmit={grant} />
    </SectionCard>
  )
}
