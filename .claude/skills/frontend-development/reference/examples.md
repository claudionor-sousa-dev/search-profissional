# Exemplos de estrutura (baseados no código atual)

## Componente reutilizável

`src/components/StatCard/` (simplificado):

```tsx
// StatCard.tsx
import type { ReactNode } from 'react'
import { Icon, type IconName } from '../Icon'
import styles from './StatCard.module.scss'

interface StatCardProps {
  icon: IconName
  label: string
  value: ReactNode
  hint?: ReactNode
  tone?: 'brand' | 'success' | 'neutral' | 'info'
}

/** Cartão de indicador do dashboard. */
export function StatCard({ icon, label, value, hint, tone = 'brand' }: StatCardProps) {
  return (
    <article className={styles.card}>
      <span className={[styles.icon, styles[tone]].join(' ')}>
        <Icon name={icon} size={22} />
      </span>
      <div>
        <h3 className={styles.label}>{label}</h3>
        <p className={styles.value}>{value}</p>
        {hint && <p className={styles.hint}>{hint}</p>}
      </div>
    </article>
  )
}
```

```ts
// index.ts
export { StatCard } from './StatCard'
```

```scss
// StatCard.module.scss
@use '../../styles/mixins' as *;

.card {
  display: flex;
  gap: 1rem;
  padding: 1.25rem;
  @include card-surface;
}

.label {
  font-size: 0.875rem;
  color: var(--color-muted);
}
```

## Página do painel com os três estados

Padrão de `src/pages/ProviderPanel/ProviderReviews/ProviderReviews.tsx`:

```tsx
export function ProviderReviews() {
  useDocumentTitle('Avaliações')
  const { state, data, setData, reload } = useRemoteData(getMyReviews)
  const reviews = data ?? NO_REVIEWS // constante fora do componente: referência estável

  return (
    <>
      <PageHeader title="Avaliações" description="…" />

      {state.status === 'loading' && <LoadingState label="Carregando avaliações…" />}

      {state.status === 'error' && (
        <StatusMessage
          tone="error"
          icon="alert"
          title="Não foi possível carregar as avaliações"
          description={getErrorMessage(state.error)}
          action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
        />
      )}

      {state.status === 'success' && reviews.length === 0 && (
        <StatusMessage icon="star" title="Você ainda não recebeu avaliações" description="…" />
      )}

      {/* conteúdo */}
    </>
  )
}
```

Quando a carga depende de um filtro, envolva em `useCallback` e use `keepPreviousData`, como em
`ProviderPerformance.tsx`:

```tsx
const load = useCallback(() => getMyPerformance(period), [period])
const { state, data, isRefreshing, reload } = useRemoteData(load, { keepPreviousData: true })
```

## Nova rota do painel

```ts
// src/config/app.ts → ROUTES.panel
performance: '/painel/desempenho',

// src/routes/AppRoutes/AppRoutes.tsx
const ProviderPerformance = lazyPage(() => import('../../pages/ProviderPanel/ProviderPerformance'), 'ProviderPerformance')
<Route path="desempenho" element={<ProviderPerformance />} />

// src/config/navigation.ts → PROVIDER_NAV_ITEMS
{ label: 'Desempenho', to: ROUTES.panel.performance, icon: 'chartBar' },
```
