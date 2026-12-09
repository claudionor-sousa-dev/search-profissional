import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar } from '../../../components/Avatar'
import { Button } from '../../../components/Button'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { DataTable, type DataTableColumn } from '../../../components/DataTable'
import { Icon } from '../../../components/Icon'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { SelectField } from '../../../components/SelectField'
import { StatusBadge } from '../../../components/StatusBadge'
import { StatusMessage } from '../../../components/StatusMessage'
import { TextField } from '../../../components/TextField'
import { ROUTES } from '../../../config/app'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { showToast } from '../../../hooks/useToast'
import type { ProviderAccount, ProviderStatusFilter } from '../../../interfaces/ProviderAccountInterface'
import { deleteProvider, listProviders, setProviderActive } from '../../../services/adminProviderService'
import { getAllCategories } from '../../../services/categoryService'
import { getErrorMessage } from '../../../services/errors'
import { formatDate } from '../../../utils/date'
import { formatLocation } from '../../../utils/format'
import { pluralize } from '../../../utils/text'
import styles from './AdminProviders.module.scss'

const STATUS_OPTIONS: { value: ProviderStatusFilter; label: string }[] = [
  { value: 'todos', label: 'Todas as situações' },
  { value: 'ativos', label: 'Ativos' },
  { value: 'inativos', label: 'Inativos' },
]

type PendingAction = { type: 'deactivate' | 'delete'; provider: ProviderAccount } | null

function isStatus(value: string | null): value is ProviderStatusFilter {
  return value === 'todos' || value === 'ativos' || value === 'inativos'
}

export function AdminProviders() {
  useDocumentTitle('Prestadores')
  // Filtros ficam na URL: podem ser compartilhados e sobrevivem ao recarregar a página.
  const [searchParams, setSearchParams] = useSearchParams()
  const urlQuery = searchParams.get('busca') ?? ''
  // O texto digitado fica em estado local e vai para a URL só após uma pausa na digitação.
  const [query, setQuery] = useState(urlQuery)
  const categoryId = searchParams.get('categoria') ?? ''
  const statusParam = searchParams.get('situacao')
  const status: ProviderStatusFilter = isStatus(statusParam) ? statusParam : 'todos'
  const debouncedQuery = useDebouncedValue(query, 300)

  useEffect(() => {
    if (debouncedQuery === urlQuery) return
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (debouncedQuery) next.set('busca', debouncedQuery)
        else next.delete('busca')
        return next
      },
      { replace: true },
    )
  }, [debouncedQuery, urlQuery, setSearchParams])

  const loadProviders = useCallback(
    () => listProviders({ query: debouncedQuery, categoryId, status }),
    [debouncedQuery, categoryId, status],
  )
  const providers = useRemoteData(loadProviders, { keepPreviousData: true })
  const categories = useRemoteData(getAllCategories)

  const [pending, setPending] = useState<PendingAction>(null)
  const [busy, setBusy] = useState(false)

  const categoryName = useMemo(() => {
    const names = new Map((categories.data ?? []).map((category) => [category.id, category.name]))
    return (id: string) => names.get(id) ?? '—'
  }, [categories.data])

  function updateFilter(key: string, value: string) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value && value !== 'todos') next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  }

  async function activate(provider: ProviderAccount) {
    try {
      await setProviderActive(provider.id, true)
      showToast(`${provider.name} foi ativado.`)
      providers.reload()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  async function confirmPending() {
    if (!pending) return
    setBusy(true)
    try {
      if (pending.type === 'delete') {
        await deleteProvider(pending.provider.id)
        showToast(`O cadastro de ${pending.provider.name} foi excluído.`)
      } else {
        await setProviderActive(pending.provider.id, false)
        showToast(`${pending.provider.name} foi desativado.`)
      }
      setPending(null)
      providers.reload()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setBusy(false)
    }
  }

  const columns: DataTableColumn<ProviderAccount>[] = [
    {
      key: 'provider',
      header: 'Prestador',
      primary: true,
      render: (provider) => (
        <div className={styles.provider}>
          <Avatar name={provider.name} photoUrl={provider.photoUrl ?? undefined} size="sm" shape={provider.type === 'empresa' ? 'square' : 'circle'} />
          <div className={styles.providerText}>
            <Link to={ROUTES.admin.provider(provider.id)} className={styles.providerName}>
              {provider.name}
            </Link>
            <span className={styles.providerEmail}>{provider.email}</span>
          </div>
        </div>
      ),
    },
    { key: 'category', header: 'Categoria', render: (provider) => categoryName(provider.categoryId) },
    { key: 'city', header: 'Cidade', render: (provider) => formatLocation(provider.location) },
    { key: 'createdAt', header: 'Cadastro', render: (provider) => formatDate(provider.createdAt) },
    {
      key: 'status',
      header: 'Situação',
      render: (provider) => (
        <StatusBadge tone={provider.active ? 'success' : 'neutral'} dot>
          {provider.active ? 'Ativo' : 'Inativo'}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'end',
      render: (provider) => (
        <div className={styles.actions}>
          <Link to={ROUTES.admin.provider(provider.id)} className={styles.iconButton}>
            <Icon name="pencil" size={17} />
            <span className="visually-hidden">Ver e editar {provider.name}</span>
          </Link>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => (provider.active ? setPending({ type: 'deactivate', provider }) : void activate(provider))}
          >
            <Icon name="power" size={17} />
            <span className="visually-hidden">
              {provider.active ? 'Desativar' : 'Ativar'} {provider.name}
            </span>
          </button>
          <button
            type="button"
            className={[styles.iconButton, styles.danger].join(' ')}
            onClick={() => setPending({ type: 'delete', provider })}
          >
            <Icon name="trash" size={17} />
            <span className="visually-hidden">Excluir {provider.name}</span>
          </button>
        </div>
      ),
    },
  ]

  const hasFilters = Boolean(query || categoryId || status !== 'todos')
  const rows = providers.data ?? []

  return (
    <>
      <PageHeader title="Prestadores" description="Consulte, edite, ative ou desative os cadastros de prestadores." />

      <div className={styles.filters} role="search">
        <TextField
          id="providers-search"
          label="Buscar"
          type="search"
          placeholder="Nome, e-mail ou cidade"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          required={false}
          className={styles.search}
        />
        <SelectField
          id="providers-category"
          label="Categoria"
          required={false}
          options={(categories.data ?? []).map((category) => ({ value: category.id, label: category.name }))}
          placeholder="Todas as categorias"
          value={categoryId}
          onChange={(event) => updateFilter('categoria', event.target.value)}
        />
        <SelectField
          id="providers-status"
          label="Situação"
          required={false}
          options={STATUS_OPTIONS}
          value={status}
          onChange={(event) => updateFilter('situacao', event.target.value)}
        />
      </div>

      {providers.state.status === 'loading' && <LoadingState label="Carregando prestadores…" />}
      {providers.state.status === 'error' && (
        <StatusMessage
          tone="error"
          icon="alert"
          title="Não foi possível carregar os prestadores"
          description={getErrorMessage(providers.state.error)}
          action={<Button variant="secondary" onClick={providers.reload}>Tentar novamente</Button>}
        />
      )}
      {providers.data && (
        <div className={providers.isRefreshing ? styles.refreshing : undefined} aria-busy={providers.isRefreshing}>
          <p className={styles.count} role="status">
            {pluralize(rows.length, 'prestador encontrado', 'prestadores encontrados')}
          </p>
          <DataTable
            caption="Lista de prestadores"
            columns={columns}
            rows={rows}
            getRowKey={(provider) => provider.id}
            empty={
              <StatusMessage
                icon="search"
                title="Nenhum prestador encontrado"
                description={hasFilters ? 'Tente outros termos ou limpe os filtros.' : 'Ainda não há prestadores cadastrados.'}
                action={
                  hasFilters && (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        // A busca sai da URL pelo efeito acima, após a pausa de digitação.
                        setQuery('')
                        setSearchParams(
                          (current) => {
                            const next = new URLSearchParams(current)
                            next.delete('categoria')
                            next.delete('situacao')
                            return next
                          },
                          { replace: true },
                        )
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

      <ConfirmDialog
        open={pending !== null}
        title={pending?.type === 'delete' ? 'Excluir cadastro?' : 'Desativar perfil?'}
        description={
          pending?.type === 'delete' ? (
            <>
              O cadastro de <strong>{pending.provider.name}</strong> e o acesso dele à plataforma serão excluídos
              permanentemente. Esta ação não pode ser desfeita.
            </>
          ) : (
            <>
              O perfil de <strong>{pending?.provider.name}</strong> deixará de aparecer para os clientes. Ele poderá ser
              reativado depois.
            </>
          )
        }
        confirmLabel={pending?.type === 'delete' ? 'Excluir cadastro' : 'Desativar perfil'}
        tone="danger"
        busy={busy}
        onConfirm={() => void confirmPending()}
        onCancel={() => setPending(null)}
      />
    </>
  )
}
