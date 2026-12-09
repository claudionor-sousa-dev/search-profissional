import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar } from '../../../components/Avatar'
import { Button } from '../../../components/Button'
import { DataTable, type DataTableColumn } from '../../../components/DataTable'
import { Icon } from '../../../components/Icon'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { StatusMessage } from '../../../components/StatusMessage'
import { SubscriptionStatusBadge } from '../../../components/SubscriptionStatusBadge'
import { TextField } from '../../../components/TextField'
import { ROUTES } from '../../../config/app'
import { SUBSCRIPTION_STATUS_META } from '../../../config/subscription'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useRemoteData } from '../../../hooks/useRemoteData'
import {
  SubscriptionStatus,
  type SubscriptionListItem,
  type SubscriptionStatusFilter,
} from '../../../interfaces/SubscriptionInterface'
import { getErrorMessage } from '../../../services/errors'
import { listSubscriptions } from '../../../services/subscriptionService'
import { formatDate } from '../../../utils/date'
import { pluralize } from '../../../utils/text'
import styles from './AdminSubscriptions.module.scss'

// Ordem dos filtros: do mais acionável para o menos.
const STATUS_ORDER: SubscriptionStatus[] = [
  SubscriptionStatus.Trial,
  SubscriptionStatus.Active,
  SubscriptionStatus.PendingPayment,
  SubscriptionStatus.Expired,
  SubscriptionStatus.Canceled,
  SubscriptionStatus.NotStarted,
]

function isStatusFilter(value: string | null): value is SubscriptionStatusFilter {
  return value === 'todas' || STATUS_ORDER.some((status) => status === value)
}

function formatOptionalDate(iso: string | null): string {
  return iso ? formatDate(iso) : '—'
}

export function AdminSubscriptions() {
  useDocumentTitle('Assinaturas')
  // A situação fica na URL (permite links diretos, como os do dashboard).
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get('situacao')
  const status: SubscriptionStatusFilter = isStatusFilter(statusParam) ? statusParam : 'todas'
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedValue(query, 300)

  // Busca todas as situações e filtra aqui, para mostrar a contagem de cada uma nos filtros.
  const load = useCallback(() => listSubscriptions({ query: debouncedQuery, status: 'todas' }), [debouncedQuery])
  const { state, data, isRefreshing, reload } = useRemoteData(load, { keepPreviousData: true })

  const all = data ?? []
  const rows = status === 'todas' ? all : all.filter((item) => item.status === status)
  const countOf = (value: SubscriptionStatus) => all.filter((item) => item.status === value).length

  function selectStatus(value: SubscriptionStatusFilter) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value === 'todas') next.delete('situacao')
        else next.set('situacao', value)
        return next
      },
      { replace: true },
    )
  }

  const columns: DataTableColumn<SubscriptionListItem>[] = [
    {
      key: 'provider',
      header: 'Prestador',
      primary: true,
      render: (item) => (
        <div className={styles.provider}>
          <Avatar name={item.providerName} photoUrl={item.photoUrl ?? undefined} size="sm" />
          <div className={styles.providerText}>
            <Link to={`${ROUTES.admin.provider(item.providerId)}#assinatura`} className={styles.providerName}>
              {item.providerName}
            </Link>
            <span className={styles.providerEmail}>{item.providerEmail}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Situação',
      render: (item) => (
        <span className={styles.status}>
          <SubscriptionStatusBadge status={item.status} />
          <span className={item.profileActive ? styles.profileOn : styles.profileOff}>
            <Icon name={item.profileActive ? 'eye' : 'eyeOff'} size={14} />
            {item.profileActive ? 'Perfil público' : 'Perfil oculto'}
          </span>
        </span>
      ),
    },
    { key: 'trialEnd', header: 'Fim do teste', render: (item) => formatOptionalDate(item.subscription.trialEndsAt) },
    { key: 'due', header: 'Vencimento', render: (item) => formatOptionalDate(item.subscription.currentPeriodEnd) },
    { key: 'lastPayment', header: 'Último pagamento', render: (item) => formatOptionalDate(item.subscription.lastPaymentAt) },
    {
      key: 'actions',
      header: '',
      align: 'end',
      render: (item) => (
        <Link to={`${ROUTES.admin.provider(item.providerId)}#assinatura`} className={styles.detailsLink}>
          Detalhes
          <span className="visually-hidden"> da assinatura de {item.providerName}</span>
          <Icon name="chevronRight" size={16} />
        </Link>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Assinaturas"
        description="Acompanhe períodos gratuitos, assinaturas ativas, vencimentos e pagamentos dos prestadores."
      />

      <div className={styles.filters}>
        <TextField
          id="subscriptions-search"
          label="Buscar prestador"
          type="search"
          placeholder="Nome ou e-mail"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          required={false}
          className={styles.search}
        />
        <div className={styles.chips} role="group" aria-label="Filtrar por situação">
          {(['todas', ...STATUS_ORDER] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={[styles.chip, status === value && styles.chipActive].filter(Boolean).join(' ')}
              aria-pressed={status === value}
              onClick={() => selectStatus(value)}
            >
              {value === 'todas' ? 'Todas' : SUBSCRIPTION_STATUS_META[value].label}
              <span className={styles.chipCount}>{value === 'todas' ? all.length : countOf(value)}</span>
            </button>
          ))}
        </div>
      </div>

      {state.status === 'loading' && <LoadingState label="Carregando assinaturas…" />}
      {state.status === 'error' && (
        <StatusMessage
          tone="error"
          icon="alert"
          title="Não foi possível carregar as assinaturas"
          description={getErrorMessage(state.error)}
          action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
        />
      )}
      {data && (
        <div className={isRefreshing ? styles.refreshing : undefined} aria-busy={isRefreshing}>
          <p className={styles.count} role="status">
            {pluralize(rows.length, 'prestador encontrado', 'prestadores encontrados')}
          </p>
          <DataTable
            caption="Assinaturas dos prestadores"
            columns={columns}
            rows={rows}
            getRowKey={(item) => item.providerId}
            empty={
              <StatusMessage
                icon="creditCard"
                title="Nenhuma assinatura encontrada"
                description="Tente outra situação ou outro termo de busca."
                action={
                  (query || status !== 'todas') && (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setQuery('')
                        selectStatus('todas')
                      }}
                    >
                      Limpar filtros
                    </Button>
                  )
                }
              />
            }
          />
        </div>
      )}
    </>
  )
}
