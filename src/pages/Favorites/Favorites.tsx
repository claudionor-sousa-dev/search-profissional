import { useEffect } from 'react'
import { Button, ButtonLink } from '../../components/Button'
import { Container } from '../../components/Container'
import { ProfessionalGrid, ProfessionalGridSkeleton } from '../../components/ProfessionalGrid'
import { StatusMessage } from '../../components/StatusMessage'
import { ROUTES } from '../../config/app'
import { useAsync } from '../../hooks/useAsync'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useFavorites } from '../../hooks/useFavorites'
import { getProfessionalsByIds } from '../../services/professionalService'
import { getErrorMessage } from '../../services/errors'
import { getFavoriteIds } from '../../utils/favorites'
import { pluralize } from '../../utils/text'
import styles from './Favorites.module.scss'

/** Carrega os perfis salvos no momento em que a página abre (remoções depois disso só filtram a lista). */
async function loadFavorites() {
  const ids = getFavoriteIds()
  const professionals = await getProfessionalsByIds(ids)
  return { ids, professionals }
}

export function Favorites() {
  useDocumentTitle('Favoritos')
  const { isFavorite, remove } = useFavorites()
  // Função de módulo: já é estável, como o useAsync exige.
  const { state, retry } = useAsync(loadFavorites)

  // RN-03: perfis que deixaram de estar disponíveis saem da lista salva, para o contador bater com a página.
  useEffect(() => {
    if (state.status !== 'success') return
    const available = new Set(state.data.professionals.map((professional) => professional.id))
    const unavailable = state.data.ids.filter((id) => !available.has(id))
    if (unavailable.length > 0) remove(unavailable)
  }, [state, remove])

  const professionals =
    state.status === 'success' ? state.data.professionals.filter((professional) => isFavorite(professional.id)) : []

  return (
    <>
      <section className={styles.top}>
        <Container>
          <h1 className={styles.title}>Favoritos</h1>
          <p className={styles.subtitle}>Os profissionais que você salvou ficam guardados neste navegador.</p>
        </Container>
      </section>

      <Container className={styles.content}>
        <section aria-labelledby="favorites-count">
          <p id="favorites-count" className={styles.count} aria-live="polite">
            {state.status === 'success'
              ? pluralize(professionals.length, 'profissional salvo', 'profissionais salvos')
              : state.status === 'loading'
                ? 'Carregando favoritos…'
                : 'Erro ao carregar os favoritos'}
          </p>

          {state.status === 'loading' && <ProfessionalGridSkeleton count={3} />}

          {state.status === 'error' && (
            <StatusMessage
              tone="error"
              icon="alert"
              title="Não foi possível carregar os favoritos"
              description={getErrorMessage(state.error)}
              action={
                <Button variant="secondary" onClick={retry}>
                  Tentar novamente
                </Button>
              }
            />
          )}

          {state.status === 'success' &&
            (professionals.length > 0 ? (
              <ProfessionalGrid professionals={professionals} />
            ) : (
              <StatusMessage
                icon="heart"
                title="Você ainda não salvou nenhum profissional"
                description="Toque no coração de um card ou de um perfil para guardar os profissionais que interessam."
                action={
                  <ButtonLink to={ROUTES.search} icon="search">
                    Buscar profissionais
                  </ButtonLink>
                }
              />
            ))}
        </section>
      </Container>
    </>
  )
}
