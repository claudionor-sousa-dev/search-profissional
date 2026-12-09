import { useMemo, useState } from 'react'
import { Button } from '../../../components/Button'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { ReviewItem } from '../../../components/ReviewItem'
import { ReviewSummary } from '../../../components/ReviewSummary'
import { SectionCard } from '../../../components/SectionCard'
import { SelectField } from '../../../components/SelectField'
import { StatusMessage } from '../../../components/StatusMessage'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useProviderPanel } from '../../../hooks/useProviderPanel'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { useReviewSort } from '../../../hooks/useReviewSort'
import type { Review } from '../../../interfaces/ReviewInterface'
import { getErrorMessage } from '../../../services/errors'
import { getMyReviews } from '../../../services/reviewService'
import { getProviderDisplayName } from '../../../utils/providerMapper'
import { isReviewSort, REVIEW_SORT_OPTIONS, summarizeRatings } from '../../../utils/reviews'
import { pluralize } from '../../../utils/text'
import { ReviewReplyForm } from './components/ReviewReplyForm'
import styles from './ProviderReviews.module.scss'

type ReplyFilter = 'todas' | 'sem-resposta'

const NO_REVIEWS: Review[] = []

export function ProviderReviews() {
  useDocumentTitle('Avaliações')
  const { account } = useProviderPanel()
  const { state, data, setData, reload } = useRemoteData(getMyReviews)
  const reviews = data ?? NO_REVIEWS
  const breakdown = useMemo(() => summarizeRatings(reviews), [reviews])
  const { sort, setSort, sorted } = useReviewSort(reviews)
  const [filter, setFilter] = useState<ReplyFilter>('todas')

  const pending = reviews.filter((review) => !review.reply).length
  const shown = filter === 'sem-resposta' ? sorted.filter((review) => !review.reply) : sorted
  const providerName = getProviderDisplayName(account)

  function replaceReview(updated: Review) {
    setData(reviews.map((review) => (review.id === updated.id ? updated : review)))
  }

  return (
    <>
      <PageHeader
        title="Avaliações"
        description="Veja o que os clientes dizem sobre seu trabalho e responda publicamente aos comentários."
      />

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
        <StatusMessage
          icon="star"
          title="Você ainda não recebeu avaliações"
          description="Quando os clientes avaliarem seu trabalho, as notas e os comentários aparecerão aqui."
        />
      )}

      {reviews.length > 0 && (
        <div className={styles.stack}>
          <SectionCard title="Resumo">
            <ReviewSummary breakdown={breakdown} />
          </SectionCard>

          <SectionCard
            title="Comentários"
            description={
              pending > 0
                ? `${pluralize(pending, 'avaliação aguarda', 'avaliações aguardam')} sua resposta.`
                : 'Todas as avaliações foram respondidas.'
            }
          >
            <div className={styles.toolbar}>
              <SelectField
                id="provider-reviews-filter"
                label="Mostrar"
                options={[
                  { value: 'todas', label: `Todas (${reviews.length})` },
                  { value: 'sem-resposta', label: `Sem resposta (${pending})` },
                ]}
                value={filter}
                onChange={(event) => setFilter(event.target.value === 'sem-resposta' ? 'sem-resposta' : 'todas')}
              />
              <SelectField
                id="provider-reviews-sort"
                label="Ordenar por"
                options={REVIEW_SORT_OPTIONS}
                value={sort}
                onChange={(event) => {
                  if (isReviewSort(event.target.value)) setSort(event.target.value)
                }}
              />
            </div>

            {shown.length === 0 ? (
              <StatusMessage icon="check" title="Nenhuma avaliação sem resposta" />
            ) : (
              <div className={styles.list}>
                {shown.map((review) => (
                  <ReviewItem key={review.id} review={review} providerName={providerName}>
                    <ReviewReplyForm review={review} onSaved={replaceReview} />
                  </ReviewItem>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </>
  )
}
