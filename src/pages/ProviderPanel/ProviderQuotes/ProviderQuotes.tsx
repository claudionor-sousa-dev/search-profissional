import { useState } from 'react'
import { Button } from '../../../components/Button'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { SelectField } from '../../../components/SelectField'
import { StatusMessage } from '../../../components/StatusMessage'
import { QUOTE_STATUS } from '../../../config/quoteRequestOptions'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { showToast } from '../../../hooks/useToast'
import type { QuoteRequest, QuoteRequestStatus } from '../../../interfaces/QuoteRequestInterface'
import { getErrorMessage } from '../../../services/errors'
import { getMyQuoteRequests, updateQuoteRequestStatus } from '../../../services/quoteRequestService'
import { pluralize } from '../../../utils/text'
import { QuoteRequestCard } from './components/QuoteRequestCard'
import styles from './ProviderQuotes.module.scss'

type QuoteFilter = 'todas' | QuoteRequestStatus

const STATUS_ORDER: QuoteRequestStatus[] = ['nova', 'respondida', 'arquivada']

const STATUS_TOASTS: Record<QuoteRequestStatus, string> = {
  nova: 'Solicitação reaberta.',
  respondida: 'Solicitação marcada como respondida.',
  arquivada: 'Solicitação arquivada.',
}

function isQuoteFilter(value: string): value is QuoteFilter {
  return value === 'todas' || STATUS_ORDER.some((status) => status === value)
}

export function ProviderQuotes() {
  useDocumentTitle('Orçamentos')
  const { state, data, setData, reload } = useRemoteData(getMyQuoteRequests)
  const [filter, setFilter] = useState<QuoteFilter>('todas')
  const [busyId, setBusyId] = useState<string | null>(null)

  const requests = data ?? []
  const countOf = (status: QuoteRequestStatus) => requests.filter((request) => request.status === status).length
  const shown = filter === 'todas' ? requests : requests.filter((request) => request.status === filter)
  const newCount = countOf('nova')

  async function changeStatus(request: QuoteRequest, status: QuoteRequestStatus) {
    setBusyId(request.id)
    try {
      const updated = await updateQuoteRequestStatus(request.id, status)
      setData(requests.map((item) => (item.id === updated.id ? updated : item)))
      showToast(request.status === 'arquivada' ? STATUS_TOASTS.nova : STATUS_TOASTS[status])
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Orçamentos"
        description="Pedidos enviados pelos clientes pelo seu perfil. Responda rápido para aumentar as chances de fechar o serviço."
      />

      {state.status === 'loading' && <LoadingState label="Carregando solicitações…" />}

      {state.status === 'error' && (
        <StatusMessage
          tone="error"
          icon="alert"
          title="Não foi possível carregar as solicitações"
          description={getErrorMessage(state.error)}
          action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
        />
      )}

      {state.status === 'success' && requests.length === 0 && (
        <StatusMessage
          icon="receipt"
          title="Você ainda não recebeu pedidos de orçamento"
          description="Quando um cliente pedir um orçamento pelo seu perfil, a solicitação aparecerá aqui."
        />
      )}

      {requests.length > 0 && (
        <div className={styles.stack}>
          <div className={styles.toolbar}>
            <p className={styles.summary} aria-live="polite">
              {newCount > 0
                ? `${pluralize(newCount, 'nova solicitação aguarda', 'novas solicitações aguardam')} resposta.`
                : 'Nenhuma solicitação aguardando resposta.'}
            </p>
            <SelectField
              id="provider-quotes-filter"
              label="Mostrar"
              options={[
                { value: 'todas', label: `Todas (${requests.length})` },
                ...STATUS_ORDER.map((status) => ({ value: status, label: `${QUOTE_STATUS[status].pluralLabel} (${countOf(status)})` })),
              ]}
              value={filter}
              onChange={(event) => {
                if (isQuoteFilter(event.target.value)) setFilter(event.target.value)
              }}
              className={styles.filter}
            />
          </div>

          {shown.length === 0 ? (
            <StatusMessage icon="receipt" title="Nenhuma solicitação nesta situação" />
          ) : (
            <div className={styles.list}>
              {shown.map((request) => (
                <QuoteRequestCard
                  key={request.id}
                  request={request}
                  busy={busyId === request.id}
                  onStatusChange={(status) => void changeStatus(request, status)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
