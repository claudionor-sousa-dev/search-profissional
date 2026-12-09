import { Link } from 'react-router-dom'
import { Button, ButtonLink } from '../../../components/Button'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { SectionCard } from '../../../components/SectionCard'
import { StatCard } from '../../../components/StatCard'
import { StatusBadge } from '../../../components/StatusBadge'
import { StatusMessage } from '../../../components/StatusMessage'
import { ROUTES } from '../../../config/app'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { getErrorMessage } from '../../../services/errors'
import { getPlatformStats } from '../../../services/platformService'
import { formatDate } from '../../../utils/date'
import styles from './AdminDashboard.module.scss'

export function AdminDashboard() {
  useDocumentTitle('Dashboard')
  const { state, data: stats, reload } = useRemoteData(getPlatformStats)

  if (state.status === 'loading') return <LoadingState label="Carregando indicadores…" />
  if (state.status === 'error' || !stats) {
    return (
      <StatusMessage
        tone="error"
        icon="alert"
        title="Não foi possível carregar o dashboard"
        description={state.status === 'error' ? getErrorMessage(state.error) : undefined}
        action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
      />
    )
  }

  const maxCategoryCount = Math.max(1, ...stats.providersByCategory.map((item) => item.count))
  const activeShare = stats.totalProviders ? Math.round((stats.activeProviders / stats.totalProviders) * 100) : 0

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Visão geral da plataforma e dos cadastros de prestadores."
        actions={
          <ButtonLink to={ROUTES.admin.providers} icon="briefcase">
            Gerenciar prestadores
          </ButtonLink>
        }
      />

      <section aria-label="Indicadores" className={styles.stats}>
        <StatCard icon="briefcase" label="Prestadores cadastrados" value={stats.totalProviders} hint="Total na plataforma" />
        <StatCard icon="eye" tone="success" label="Perfis ativos" value={stats.activeProviders} hint={`${activeShare}% do total`} />
        <StatCard icon="eyeOff" tone="neutral" label="Perfis inativos" value={stats.inactiveProviders} hint="Ocultos para os clientes" />
        <StatCard
          icon="calendar"
          tone="info"
          label="Cadastros recentes"
          value={stats.recentSignups}
          hint={`Nos últimos ${stats.recentSignupDays} dias`}
        />
      </section>

      <div className={styles.grid}>
        <SectionCard title="Prestadores por categoria" description="Categoria principal de cada cadastro.">
          {stats.providersByCategory.length === 0 ? (
            <p className={styles.empty}>Nenhum prestador cadastrado ainda.</p>
          ) : (
            <ul className={styles.bars}>
              {stats.providersByCategory.map((item) => (
                <li key={item.categoryId}>
                  <div className={styles.barLabel}>
                    <span>{item.name}</span>
                    <strong>{item.count}</strong>
                  </div>
                  <span className={styles.bar} aria-hidden="true">
                    <span style={{ width: `${(item.count / maxCategoryCount) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <div className={styles.side}>
          <SectionCard title="Plataforma">
            <dl className={styles.overview}>
              <div>
                <dt>Categorias ativas</dt>
                <dd>
                  {stats.activeCategories} de {stats.totalCategories}
                </dd>
              </div>
              <div>
                <dt>Usuários</dt>
                <dd>{stats.totalUsers}</dd>
              </div>
              <div>
                <dt>Administradores</dt>
                <dd>{stats.adminUsers}</dd>
              </div>
            </dl>
            <div className={styles.links}>
              <Link to={ROUTES.admin.categories}>Gerenciar categorias</Link>
              <Link to={ROUTES.admin.users}>Gerenciar usuários</Link>
            </div>
          </SectionCard>

          <SectionCard
            title="Últimos cadastros"
            actions={
              <ButtonLink to={ROUTES.admin.providers} variant="ghost" size="sm">
                Ver todos
              </ButtonLink>
            }
          >
            <ul className={styles.latest}>
              {stats.latestProviders.map((provider) => (
                <li key={provider.id}>
                  <div>
                    <Link to={ROUTES.admin.provider(provider.id)} className={styles.latestName}>
                      {provider.name}
                    </Link>
                    <span className={styles.latestMeta}>
                      {provider.city} · {formatDate(provider.createdAt)}
                    </span>
                  </div>
                  <StatusBadge tone={provider.active ? 'success' : 'neutral'} dot>
                    {provider.active ? 'Ativo' : 'Inativo'}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      </div>
    </>
  )
}
