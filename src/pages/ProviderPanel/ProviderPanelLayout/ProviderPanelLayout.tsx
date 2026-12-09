import { useCallback } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { DashboardLayout } from '../../../components/DashboardLayout'
import { LoadingState } from '../../../components/LoadingState'
import { StatusBadge } from '../../../components/StatusBadge'
import { StatusMessage } from '../../../components/StatusMessage'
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
import styles from './ProviderPanelLayout.module.scss'

async function loadPanelData() {
  const [account, categories] = await Promise.all([getMyProviderAccount(), getAllCategories()])
  return { account, categories }
}

/** Carrega o cadastro do prestador autenticado e o compartilha com as páginas do painel. */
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
      try {
        replaceAccount(await updateMyProviderAccount(patch))
        showToast(successMessage)
        return true
      } catch (error) {
        showToast(getErrorMessage(error, 'Não foi possível salvar. Tente novamente.'), 'error')
        return false
      }
    },
    [replaceAccount],
  )

  const account = data?.account
  const sidebarExtra = account && (
    <div className={styles.status}>
      <StatusBadge tone={account.active ? 'success' : 'neutral'} dot>
        {account.active ? 'Perfil ativo' : 'Perfil inativo'}
      </StatusBadge>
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
      {data && (
        <Outlet
          context={{ account: data.account, categories: data.categories, saveAccount, replaceAccount } satisfies ProviderPanelContext}
        />
      )}
    </DashboardLayout>
  )
}
