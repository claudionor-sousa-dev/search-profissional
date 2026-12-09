import { useCallback, useEffect } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { DashboardLayout } from '../../../components/DashboardLayout'
import { LoadingState } from '../../../components/LoadingState'
import { StatusBadge } from '../../../components/StatusBadge'
import { StatusMessage } from '../../../components/StatusMessage'
import { SubscriptionStatusBadge } from '../../../components/SubscriptionStatusBadge'
import { ROUTES } from '../../../config/app'
import { PROVIDER_NAV_ITEMS } from '../../../config/navigation'
import { useAuth } from '../../../hooks/useAuth'
import type { ProviderPanelContext } from '../../../hooks/useProviderPanel'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { showToast } from '../../../hooks/useToast'
import type { ProviderSelfPatch } from '../../../interfaces/ProviderAccountInterface'
import { getAllCategories } from '../../../services/categoryService'
import { getErrorMessage } from '../../../services/errors'
import { getMyProviderAccount, updateMyProviderAccount } from '../../../services/providerAccountService'
import { getMySubscription } from '../../../services/subscriptionService'
import { getSubscriptionAccess } from '../../../utils/subscription'
import { SubscriptionAlert } from './components/SubscriptionAlert'
import styles from './ProviderPanelLayout.module.scss'

// Maior atraso aceito pelo setTimeout (~24 dias); acima disso, não agenda.
const MAX_TIMEOUT_MS = 2 ** 31 - 1

async function loadPanelData() {
  const [account, categories, subscription] = await Promise.all([
    getMyProviderAccount(),
    getAllCategories(),
    getMySubscription(),
  ])
  return { account, categories, subscription }
}

/** Carrega o cadastro e a assinatura do prestador autenticado e os compartilha com as páginas do painel. */
export function ProviderPanelLayout() {
  const { user } = useAuth()
  const { state, data, reload, setData } = useRemoteData(loadPanelData)

  const replaceAccount = useCallback<ProviderPanelContext['replaceAccount']>(
    (account) => {
      if (data) setData({ ...data, account })
    },
    [data, setData],
  )

  const saveAccount = useCallback<ProviderPanelContext['saveAccount']>(
    async (patch: ProviderSelfPatch, successMessage: string) => {
      if (!data) return false
      try {
        const account = await updateMyProviderAccount(patch)
        // Ativar o perfil pode iniciar o período gratuito: atualiza também a assinatura.
        const subscription = patch.active !== undefined ? await getMySubscription() : data.subscription
        setData({ ...data, account, subscription })
        showToast(successMessage)
        return true
      } catch (error) {
        showToast(getErrorMessage(error, 'Não foi possível salvar. Tente novamente.'), 'error')
        return false
      }
    },
    [data, setData],
  )

  const access = data ? getSubscriptionAccess(data.subscription.subscription) : null
  const accessEndsAt = access?.accessEndsAt ?? null

  // Quando o teste ou o período pago termina com o painel aberto, recarrega para refletir a nova situação.
  useEffect(() => {
    if (!accessEndsAt) return
    const delay = new Date(accessEndsAt).getTime() - Date.now() + 1000
    if (delay <= 0 || delay > MAX_TIMEOUT_MS) return
    const timer = window.setTimeout(reload, delay)
    return () => window.clearTimeout(timer)
  }, [accessEndsAt, reload])

  const account = data?.account
  const sidebarExtra = account && access && (
    <div className={styles.status}>
      <StatusBadge tone={account.active ? 'success' : 'neutral'} dot>
        {account.active ? 'Perfil ativo' : 'Perfil inativo'}
      </StatusBadge>
      <Link to={ROUTES.panel.subscription} className={styles.statusRow}>
        Assinatura: <SubscriptionStatusBadge status={access.status} />
      </Link>
      <Link to={ROUTES.panel.preview} className={styles.statusLink}>
        Ver como os clientes veem
      </Link>
    </div>
  )

  return (
    <DashboardLayout
      areaLabel="Painel do prestador"
      navItems={PROVIDER_NAV_ITEMS}
      user={{ name: user?.name ?? '', subtitle: 'Prestador', photoUrl: account?.photoUrl }}
      sidebarExtra={sidebarExtra}
    >
      {state.status === 'loading' && <LoadingState label="Carregando seu painel…" />}
      {state.status === 'error' && (
        <StatusMessage
          tone="error"
          icon="alert"
          title="Não foi possível carregar seu painel"
          description={getErrorMessage(state.error, 'Verifique sua conexão e tente novamente.')}
          action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
        />
      )}
      {data && access && (
        <>
          <SubscriptionAlert subscription={data.subscription} access={access} profileActive={data.account.active} />
          <Outlet
            context={
              {
                account: data.account,
                categories: data.categories,
                subscription: data.subscription,
                access,
                saveAccount,
                replaceAccount,
                refreshPanel: reload,
              } satisfies ProviderPanelContext
            }
          />
        </>
      )}
    </DashboardLayout>
  )
}
