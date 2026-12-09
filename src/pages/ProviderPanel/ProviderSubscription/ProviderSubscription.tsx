import { useState } from 'react'
import { Button } from '../../../components/Button'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { NoticeBanner } from '../../../components/NoticeBanner'
import { PageHeader } from '../../../components/PageHeader'
import { PaymentHistory } from '../../../components/PaymentHistory'
import { PlanCard } from '../../../components/PlanCard'
import { SectionCard } from '../../../components/SectionCard'
import { StatusBadge } from '../../../components/StatusBadge'
import { SubscriptionStatusBadge } from '../../../components/SubscriptionStatusBadge'
import { TrialIndicator } from '../../../components/TrialIndicator'
import { SHOW_SUBSCRIPTION_DEMO_TOOLS, TRIAL_DAYS } from '../../../config/subscription'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useProviderPanel } from '../../../hooks/useProviderPanel'
import { showToast } from '../../../hooks/useToast'
import { SubscriptionStatus } from '../../../interfaces/SubscriptionInterface'
import { getErrorMessage } from '../../../services/errors'
import { startSubscriptionCheckout } from '../../../services/paymentService'
import { cancelMySubscription, resumeMySubscription } from '../../../services/subscriptionService'
import { formatDateTime } from '../../../utils/date'
import { formatCurrency } from '../../../utils/format'
import { getSubscriptionNotice } from '../../../utils/subscriptionNotice'
import { SubscriptionDemoTools } from './components/SubscriptionDemoTools'
import styles from './ProviderSubscription.module.scss'

type Busy = 'checkout' | 'cancel' | 'resume' | null

function formatOptionalDate(iso: string | null): string {
  return iso ? formatDateTime(iso) : '—'
}

export function ProviderSubscription() {
  useDocumentTitle('Minha assinatura')
  const { account, subscription: data, access, refreshPanel } = useProviderPanel()
  const { subscription, plan, payments } = data
  const [busy, setBusy] = useState<Busy>(null)
  const [confirmCancel, setConfirmCancel] = useState(false)

  const notice = getSubscriptionNotice({ subscription, plan, access, profileActive: account.active })
  const hasPaidPlan = access.status === SubscriptionStatus.Active || access.status === SubscriptionStatus.Canceled
  const isPending = access.status === SubscriptionStatus.PendingPayment
  const inTrial = access.trialDaysLeft !== null

  async function run(action: Exclude<Busy, null>) {
    setBusy(action)
    try {
      if (action === 'checkout') {
        const session = await startSubscriptionCheckout()
        // Com um gateway real, o prestador seria levado à página de pagamento do gateway.
        if (session.checkoutUrl) {
          window.location.assign(session.checkoutUrl)
          return
        }
        showToast('Pedido de assinatura criado. Aguardando a confirmação do pagamento.', 'info')
      } else if (action === 'cancel') {
        await cancelMySubscription()
        setConfirmCancel(false)
        showToast('Renovação cancelada. Seu perfil continua ativo até o vencimento.', 'info')
      } else {
        await resumeMySubscription()
        showToast('Renovação mensal retomada.')
      }
      refreshPanel()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setBusy(null)
    }
  }

  const planAction = hasPaidPlan ? null : (
    <Button
      size="lg"
      fullWidth
      icon={isPending ? 'hourglass' : 'creditCard'}
      disabled={isPending || busy !== null}
      aria-busy={busy === 'checkout'}
      onClick={() => void run('checkout')}
    >
      {isPending ? 'Aguardando confirmação do pagamento' : busy === 'checkout' ? 'Gerando pagamento…' : 'Assinar agora'}
    </Button>
  )

  return (
    <>
      <PageHeader title="Minha assinatura" description="Acompanhe seu plano, o período gratuito e os pagamentos." />

      <NoticeBanner tone={notice.tone} icon={notice.icon} title={notice.title} className={styles.notice}>
        {notice.message}
      </NoticeBanner>

      <div className={styles.layout}>
        <div className={styles.main}>
          <SectionCard
            title="Situação da assinatura"
            actions={<SubscriptionStatusBadge status={access.status} />}
          >
            {inTrial && subscription.trialStartedAt && subscription.trialEndsAt && (
              <div className={styles.trial}>
                <TrialIndicator startedAt={subscription.trialStartedAt} endsAt={subscription.trialEndsAt} />
              </div>
            )}

            <dl className={styles.details}>
              <div>
                <dt>Plano atual</dt>
                <dd>{hasPaidPlan ? plan.name : inTrial ? 'Período gratuito' : 'Nenhum plano contratado'}</dd>
              </div>
              <div>
                <dt>Valor da assinatura</dt>
                <dd>{formatCurrency(plan.priceCents)} / mês</dd>
              </div>
              <div>
                <dt>Início do período gratuito</dt>
                <dd>{subscription.trialStartedAt ? formatDateTime(subscription.trialStartedAt) : 'Começa quando você ativar o perfil'}</dd>
              </div>
              <div>
                <dt>Fim do período gratuito</dt>
                <dd>{formatOptionalDate(subscription.trialEndsAt)}</dd>
              </div>
              <div>
                <dt>Início da assinatura</dt>
                <dd>{formatOptionalDate(subscription.startedAt)}</dd>
              </div>
              <div>
                <dt>{access.status === SubscriptionStatus.Canceled ? 'Acesso até' : 'Vencimento'}</dt>
                <dd>{formatOptionalDate(subscription.currentPeriodEnd)}</dd>
              </div>
              <div>
                <dt>Último pagamento</dt>
                <dd>{formatOptionalDate(subscription.lastPaymentAt)}</dd>
              </div>
              <div>
                <dt>Renovação</dt>
                <dd>
                  {access.status === SubscriptionStatus.Active
                    ? 'Automática, todo mês'
                    : access.status === SubscriptionStatus.Canceled
                      ? 'Cancelada'
                      : '—'}
                </dd>
              </div>
            </dl>

            {access.status === SubscriptionStatus.Active && (
              <div className={styles.manage}>
                <Button variant="ghost" size="sm" icon="close" onClick={() => setConfirmCancel(true)}>
                  Cancelar renovação
                </Button>
              </div>
            )}
            {access.status === SubscriptionStatus.Canceled && (
              <div className={styles.manage}>
                <Button variant="secondary" size="sm" icon="refresh" disabled={busy !== null} onClick={() => void run('resume')}>
                  Retomar renovação
                </Button>
              </div>
            )}
          </SectionCard>

          {SHOW_SUBSCRIPTION_DEMO_TOOLS && (
            <SubscriptionDemoTools
              pendingPaymentId={subscription.pendingPaymentId}
              trialRunning={inTrial}
              onChange={refreshPanel}
            />
          )}

          <SectionCard title="Histórico de pagamentos" description="Cobranças da assinatura e a situação de cada uma.">
            <PaymentHistory payments={payments} />
          </SectionCard>
        </div>

        <aside className={styles.aside}>
          <PlanCard
            plan={plan}
            badge={
              hasPaidPlan ? (
                <StatusBadge tone="success" icon="check">
                  Seu plano
                </StatusBadge>
              ) : (
                <StatusBadge tone="brand" icon="star">
                  Recomendado
                </StatusBadge>
              )
            }
            action={planAction}
            footnote={
              access.trialAvailable
                ? `Seus ${TRIAL_DAYS} dias gratuitos começam quando você ativar o perfil.`
                : 'O pagamento é feito no ambiente seguro do parceiro de pagamentos. Não guardamos dados de cartão.'
            }
          />
        </aside>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancelar a renovação?"
        description={
          <>
            Sua assinatura não será renovada. O perfil continua público até{' '}
            <strong>{formatOptionalDate(subscription.currentPeriodEnd)}</strong> e depois é desativado automaticamente.
            Seus dados, serviços e fotos não serão excluídos.
          </>
        }
        confirmLabel="Cancelar renovação"
        tone="danger"
        busy={busy === 'cancel'}
        onConfirm={() => void run('cancel')}
        onCancel={() => setConfirmCancel(false)}
      />
    </>
  )
}
