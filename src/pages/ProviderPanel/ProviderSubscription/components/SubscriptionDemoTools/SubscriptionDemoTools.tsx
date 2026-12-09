import { useState } from 'react'
import { Button } from '../../../../../components/Button'
import { Icon } from '../../../../../components/Icon'
import { showToast } from '../../../../../hooks/useToast'
import { getErrorMessage } from '../../../../../services/errors'
import { simulateGatewayNotificationForDemo } from '../../../../../services/paymentService'
import { endMyTrialNowForDemo } from '../../../../../services/subscriptionService'
import styles from './SubscriptionDemoTools.module.scss'

interface SubscriptionDemoToolsProps {
  pendingPaymentId: string | null
  trialRunning: boolean
  /** Chamado após cada simulação, para recarregar o painel. */
  onChange: () => void
}

type DemoAction = 'approve' | 'refuse' | 'end-trial'

/**
 * Ferramentas SOMENTE para demonstração local: imitam o que o gateway e o backend fariam.
 * Não existirão no produto real.
 */
export function SubscriptionDemoTools({ pendingPaymentId, trialRunning, onChange }: SubscriptionDemoToolsProps) {
  const [running, setRunning] = useState<DemoAction | null>(null)

  if (!pendingPaymentId && !trialRunning) return null

  async function run(action: DemoAction) {
    setRunning(action)
    try {
      if (action === 'end-trial') {
        await endMyTrialNowForDemo()
        showToast('Período gratuito encerrado (simulação).', 'info')
      } else if (pendingPaymentId) {
        const payment = await simulateGatewayNotificationForDemo(pendingPaymentId, action === 'approve' ? 'approved' : 'refused')
        if (payment.status === 'approved') showToast('Sua assinatura está ativa! Seu perfil está disponível para os clientes.')
        else showToast('O pagamento foi recusado pelo gateway (simulação).', 'error')
      }
      onChange()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setRunning(null)
    }
  }

  return (
    <section className={styles.tools} aria-labelledby="demo-tools-title">
      <h2 id="demo-tools-title" className={styles.title}>
        <Icon name="settings" size={18} />
        Ambiente de demonstração
      </h2>
      {pendingPaymentId && (
        <div className={styles.group}>
          <p>
            Sem backend, nenhum pagamento é aprovado sozinho. No produto real, a confirmação chega ao servidor pela
            notificação do gateway (webhook). Simule a resposta:
          </p>
          <div className={styles.actions}>
            <Button size="sm" icon="check" disabled={running !== null} onClick={() => void run('approve')}>
              {running === 'approve' ? 'Confirmando…' : 'Aprovar pagamento'}
            </Button>
            <Button size="sm" variant="secondary" icon="close" disabled={running !== null} onClick={() => void run('refuse')}>
              Recusar pagamento
            </Button>
          </div>
        </div>
      )}
      {trialRunning && (
        <div className={styles.group}>
          <p>Veja o que acontece quando o período gratuito termina, sem esperar os dias passarem.</p>
          <div className={styles.actions}>
            <Button size="sm" variant="secondary" icon="hourglass" disabled={running !== null} onClick={() => void run('end-trial')}>
              Encerrar período gratuito agora
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
