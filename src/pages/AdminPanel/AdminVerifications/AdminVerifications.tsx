import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { SegmentedControl } from '../../../components/SegmentedControl'
import { StatusBadge } from '../../../components/StatusBadge'
import { StatusMessage } from '../../../components/StatusMessage'
import { ROUTES } from '../../../config/app'
import {
  isVerificationQueueFilter,
  VERIFICATION_QUEUE_OPTIONS,
  VERIFICATION_STATUS,
} from '../../../config/verificationOptions'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { showToast } from '../../../hooks/useToast'
import type { VerificationQueueFilter, VerificationRequest } from '../../../interfaces/VerificationInterface'
import { getErrorMessage } from '../../../services/errors'
import {
  approveVerification,
  listVerificationRequests,
  rejectVerification,
} from '../../../services/verificationService'
import { formatDate } from '../../../utils/date'
import { formatProviderType } from '../../../utils/format'
import { RejectVerificationDialog } from './components/RejectVerificationDialog'
import styles from './AdminVerifications.module.scss'

const EMPTY_MESSAGES: Record<VerificationQueueFilter, string> = {
  'em-analise': 'Nenhum pedido aguardando análise.',
  verificado: 'Nenhum perfil verificado ainda.',
  rejeitado: 'Nenhum pedido rejeitado.',
}

const NO_REQUESTS: VerificationRequest[] = []

export function AdminVerifications() {
  useDocumentTitle('Verificações')
  // O filtro fica na URL, como nas outras listas do admin (permite links diretos).
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get('situacao')
  const status: VerificationQueueFilter = isVerificationQueueFilter(statusParam) ? statusParam : 'em-analise'

  const load = useCallback(() => listVerificationRequests(status), [status])
  const { state, data, setData, isRefreshing, reload } = useRemoteData(load, { keepPreviousData: true })
  const requests = data ?? NO_REQUESTS

  const [approving, setApproving] = useState<VerificationRequest | null>(null)
  const [rejecting, setRejecting] = useState<VerificationRequest | null>(null)
  const [busy, setBusy] = useState(false)

  function selectStatus(value: VerificationQueueFilter) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value === 'em-analise') next.delete('situacao')
        else next.set('situacao', value)
        return next
      },
      { replace: true },
    )
  }

  /** Tira o pedido analisado da fila atual. */
  function removeFromList(providerId: string) {
    setData(requests.filter((request) => request.providerId !== providerId))
  }

  async function confirmApproval() {
    if (!approving) return
    setBusy(true)
    try {
      await approveVerification(approving.providerId)
      removeFromList(approving.providerId)
      showToast(`${approving.providerName} agora exibe o selo Perfil verificado.`)
      setApproving(null)
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setBusy(false)
    }
  }

  async function submitRejection(reason: string): Promise<boolean> {
    if (!rejecting) return false
    try {
      await rejectVerification(rejecting.providerId, reason)
      removeFromList(rejecting.providerId)
      showToast(`Pedido de ${rejecting.providerName} rejeitado.`)
      return true
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
      return false
    }
  }

  return (
    <>
      <PageHeader
        title="Verificações"
        description="Confira os dados cadastrais (nome, tipo e CPF/CNPJ) dos prestadores que pediram o selo Perfil verificado. O selo não avalia a qualidade do serviço."
      />

      <div className={styles.toolbar}>
        <SegmentedControl
          legend="Situação dos pedidos"
          name="verification-status"
          options={VERIFICATION_QUEUE_OPTIONS}
          value={status}
          onChange={selectStatus}
        />
      </div>

      {state.status === 'loading' && <LoadingState label="Carregando pedidos…" />}

      {state.status === 'error' && (
        <StatusMessage
          tone="error"
          icon="alert"
          title="Não foi possível carregar os pedidos"
          description={getErrorMessage(state.error)}
          action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
        />
      )}

      {state.status === 'success' && requests.length === 0 && (
        <StatusMessage icon="shield" title={EMPTY_MESSAGES[status]} />
      )}

      {requests.length > 0 && (
        <ul className={[styles.list, isRefreshing ? styles.refreshing : ''].join(' ')} aria-busy={isRefreshing}>
          {requests.map((request) => {
            const meta = VERIFICATION_STATUS[request.verification.status]
            const titleId = `verification-${request.providerId}`
            return (
              <li key={request.providerId}>
                <article className={styles.card} aria-labelledby={titleId}>
                  <header className={styles.cardHeader}>
                    <h2 id={titleId} className={styles.name}>
                      <Link to={ROUTES.admin.provider(request.providerId)}>{request.providerName}</Link>
                    </h2>
                    <StatusBadge tone={meta.tone} icon={meta.icon}>
                      {meta.label}
                    </StatusBadge>
                  </header>

                  <dl className={styles.details}>
                    <div>
                      <dt>Tipo</dt>
                      <dd>{formatProviderType(request.type)}</dd>
                    </div>
                    <div>
                      <dt>{request.type === 'empresa' ? 'CNPJ' : 'CPF'}</dt>
                      <dd>{request.document || '—'}</dd>
                    </div>
                    <div>
                      <dt>Cidade</dt>
                      <dd>{request.city}</dd>
                    </div>
                    <div>
                      <dt>Pedido em</dt>
                      <dd>{request.verification.requestedAt ? formatDate(request.verification.requestedAt) : '—'}</dd>
                    </div>
                    {request.verification.reviewedAt && (
                      <div>
                        <dt>Analisado em</dt>
                        <dd>
                          {formatDate(request.verification.reviewedAt)}
                          {request.verification.reviewedBy && ` por ${request.verification.reviewedBy.name}`}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {request.verification.rejectionReason && (
                    <p className={styles.reason}>
                      <strong>Motivo:</strong> {request.verification.rejectionReason}
                    </p>
                  )}

                  {request.verification.status === 'em-analise' && (
                    <div className={styles.actions}>
                      <Button
                        variant="secondary"
                        icon="close"
                        onClick={() => setRejecting(request)}
                        aria-label={`Rejeitar ${request.providerName}`}
                      >
                        Rejeitar
                      </Button>
                      <Button icon="check" onClick={() => setApproving(request)} aria-label={`Aprovar ${request.providerName}`}>
                        Aprovar
                      </Button>
                    </div>
                  )}
                </article>
              </li>
            )
          })}
        </ul>
      )}

      <ConfirmDialog
        open={approving !== null}
        title="Aprovar a verificação?"
        description={`Confirme que nome, tipo e ${approving?.type === 'empresa' ? 'CNPJ' : 'CPF'} de ${approving?.providerName ?? ''} foram conferidos. O selo aparece na busca e no perfil público.`}
        confirmLabel="Aprovar"
        busy={busy}
        onConfirm={confirmApproval}
        onCancel={() => setApproving(null)}
      />

      <RejectVerificationDialog
        providerName={rejecting?.providerName ?? null}
        onClose={() => setRejecting(null)}
        onSubmit={submitRejection}
      />
    </>
  )
}
