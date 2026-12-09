import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { DataTable, type DataTableColumn } from '../../../components/DataTable'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { SelectField } from '../../../components/SelectField'
import { StatusBadge } from '../../../components/StatusBadge'
import { StatusMessage } from '../../../components/StatusMessage'
import { TextField } from '../../../components/TextField'
import { ROUTES } from '../../../config/app'
import { ROLE_LABELS } from '../../../config/permissions'
import { useAuth } from '../../../hooks/useAuth'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { showToast } from '../../../hooks/useToast'
import { UserRole, type NewAdminInput, type UserSummary } from '../../../interfaces/UserInterface'
import { getErrorMessage } from '../../../services/errors'
import { createAdmin, listUsers, removeAdmin, setUserActive } from '../../../services/userService'
import { formatDate, formatDateTime } from '../../../utils/date'
import { normalizeText, pluralize } from '../../../utils/text'
import { NewAdminDialog } from './components/NewAdminDialog'
import styles from './AdminUsers.module.scss'

type RoleFilter = 'todos' | UserRole
type PendingAction = { type: 'block' | 'remove'; user: UserSummary } | null

const ROLE_OPTIONS: { value: RoleFilter; label: string }[] = [
  { value: 'todos', label: 'Todos os perfis' },
  { value: UserRole.Admin, label: 'Administradores' },
  { value: UserRole.Provider, label: 'Prestadores' },
]

export function AdminUsers() {
  useDocumentTitle('Usuários')
  const { user: currentUser, can } = useAuth()
  const { state, data, reload } = useRemoteData(listUsers)
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<RoleFilter>('todos')
  const [creating, setCreating] = useState(false)
  const [pending, setPending] = useState<PendingAction>(null)
  const [busy, setBusy] = useState(false)

  const rows = useMemo(() => {
    const term = normalizeText(query)
    return (data ?? []).filter(
      (user) =>
        (role === 'todos' || user.role === role) &&
        (!term || normalizeText(`${user.name} ${user.email}`).includes(term)),
    )
  }, [data, query, role])

  async function handleCreate(input: NewAdminInput) {
    try {
      const created = await createAdmin(input)
      showToast(`${created.name} agora é administrador.`)
      reload()
      return true
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
      return false
    }
  }

  async function unblock(user: UserSummary) {
    try {
      await setUserActive(user.id, true)
      showToast(`Acesso de ${user.name} liberado.`)
      reload()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    }
  }

  async function confirmPending() {
    if (!pending) return
    setBusy(true)
    try {
      if (pending.type === 'remove') {
        await removeAdmin(pending.user.id)
        showToast(`Acesso administrativo de ${pending.user.name} removido.`)
      } else {
        await setUserActive(pending.user.id, false)
        showToast(`Acesso de ${pending.user.name} bloqueado.`)
      }
      setPending(null)
      reload()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setBusy(false)
    }
  }

  const columns: DataTableColumn<UserSummary>[] = [
    {
      key: 'user',
      header: 'Usuário',
      primary: true,
      render: (user) => (
        <div className={styles.user}>
          <p className={styles.name}>
            {user.name}
            {user.id === currentUser?.id && <StatusBadge tone="info">Você</StatusBadge>}
          </p>
          <p className={styles.email}>{user.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Perfil',
      render: (user) => (
        <StatusBadge tone={user.role === UserRole.Admin ? 'brand' : 'neutral'} icon={user.role === UserRole.Admin ? 'shield' : 'briefcase'}>
          {ROLE_LABELS[user.role]}
        </StatusBadge>
      ),
    },
    {
      key: 'access',
      header: 'Acesso',
      render: (user) =>
        !user.active ? (
          <StatusBadge tone="danger" dot>
            Bloqueado
          </StatusBadge>
        ) : user.hasPassword ? (
          <StatusBadge tone="success" dot>
            Liberado
          </StatusBadge>
        ) : (
          <span className={styles.muted} title="Conta fictícia de demonstração, sem senha definida">
            Sem senha (demo)
          </span>
        ),
    },
    {
      key: 'lastLogin',
      header: 'Último acesso',
      render: (user) => (user.lastLoginAt ? formatDateTime(user.lastLoginAt) : <span className={styles.muted}>Nunca</span>),
    },
    { key: 'createdAt', header: 'Criado em', render: (user) => formatDate(user.createdAt) },
    {
      key: 'actions',
      header: '',
      align: 'end',
      render: (user) => {
        if (user.id === currentUser?.id) return <span className={styles.muted}>—</span>
        return (
          <div className={styles.actions}>
            {user.providerId && (
              <Link to={ROUTES.admin.provider(user.providerId)} className={styles.textButton}>
                Ver cadastro
              </Link>
            )}
            {user.active ? (
              <button type="button" className={styles.textButton} onClick={() => setPending({ type: 'block', user })}>
                Bloquear
              </button>
            ) : (
              <button type="button" className={styles.textButton} onClick={() => void unblock(user)}>
                Desbloquear
              </button>
            )}
            {user.role === UserRole.Admin && can('admins:manage') && (
              <button
                type="button"
                className={[styles.textButton, styles.danger].join(' ')}
                onClick={() => setPending({ type: 'remove', user })}
              >
                Remover acesso
              </button>
            )}
          </div>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader
        title="Usuários"
        description="Veja quem acessa a plataforma, identifique administradores e prestadores e gerencie permissões."
        actions={
          can('admins:manage') && (
            <Button icon="shield" onClick={() => setCreating(true)}>
              Novo administrador
            </Button>
          )
        }
      />

      <div className={styles.filters} role="search">
        <TextField
          id="users-search"
          label="Buscar"
          type="search"
          placeholder="Nome ou e-mail"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          required={false}
        />
        <SelectField
          id="users-role"
          label="Perfil"
          options={ROLE_OPTIONS}
          value={role}
          onChange={(event) => setRole(event.target.value as RoleFilter)}
          required={false}
        />
      </div>

      {state.status === 'loading' && <LoadingState label="Carregando usuários…" />}
      {state.status === 'error' && (
        <StatusMessage
          tone="error"
          icon="alert"
          title="Não foi possível carregar os usuários"
          description={getErrorMessage(state.error)}
          action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
        />
      )}
      {data && (
        <>
          <p className={styles.count} role="status">
            {pluralize(rows.length, 'usuário', 'usuários')}
          </p>
          <DataTable
            caption="Usuários da plataforma"
            columns={columns}
            rows={rows}
            getRowKey={(user) => user.id}
            empty={<StatusMessage icon="users" title="Nenhum usuário encontrado" description="Tente outros termos de busca." />}
          />
        </>
      )}

      <NewAdminDialog open={creating} onClose={() => setCreating(false)} onSubmit={handleCreate} />

      <ConfirmDialog
        open={pending !== null}
        title={pending?.type === 'remove' ? 'Remover acesso administrativo?' : 'Bloquear acesso?'}
        description={
          pending?.type === 'remove' ? (
            <>
              A conta de administrador de <strong>{pending.user.name}</strong> será excluída e ela não poderá mais acessar o
              painel.
            </>
          ) : (
            <>
              <strong>{pending?.user.name}</strong> não conseguirá entrar na plataforma até que o acesso seja liberado.
              {pending?.user.role === UserRole.Provider && ' O perfil público não é alterado.'}
            </>
          )
        }
        confirmLabel={pending?.type === 'remove' ? 'Remover acesso' : 'Bloquear'}
        tone="danger"
        busy={busy}
        onConfirm={() => void confirmPending()}
        onCancel={() => setPending(null)}
      />
    </>
  )
}
