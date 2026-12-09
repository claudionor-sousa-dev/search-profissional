import { useCallback, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ROUTES } from '../../config/app'
import { Button, ButtonLink } from '../../components/Button'
import { Container } from '../../components/Container'
import { StatusMessage } from '../../components/StatusMessage'
import { useAsync } from '../../hooks/useAsync'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import type { ContactEventType } from '../../interfaces/PerformanceInterface'
import { recordProfileEvent, recordProfileView } from '../../services/performanceService'
import { getProfessionalBySlug } from '../../services/professionalService'
import { ProfessionalProfileContent } from './ProfessionalProfileContent'
import { ProfessionalProfileSkeleton } from './ProfessionalProfileSkeleton'
import styles from './ProfessionalProfile.module.scss'

export function ProfessionalProfile() {
  const { slug = '' } = useParams()
  const loadProfessional = useCallback(() => getProfessionalBySlug(slug), [slug])
  const { state, retry } = useAsync(loadProfessional)

  const professional = state.status === 'success' ? state.data : null
  const professionalId = professional?.id

  useEffect(() => {
    if (professionalId) void recordProfileView(professionalId)
  }, [professionalId])

  useDocumentTitle(
    state.status === 'loading' ? 'Carregando perfil' : professional ? professional.name : 'Perfil não encontrado',
  )

  if (state.status === 'loading') return <ProfessionalProfileSkeleton />

  if (state.status === 'error') {
    return (
      <Container className={styles.feedback}>
        <StatusMessage
          tone="error"
          icon="alert"
          title="Não foi possível carregar este perfil"
          description="Verifique sua conexão e tente novamente."
          action={<Button variant="secondary" onClick={retry}>Tentar novamente</Button>}
        />
      </Container>
    )
  }

  if (!professional) {
    return (
      <Container className={styles.feedback}>
        <StatusMessage
          icon="user"
          title="Perfil não encontrado"
          description="Este profissional pode ter desativado o perfil ou o endereço está incorreto."
          action={
            <ButtonLink to={ROUTES.search} icon="search">
              Buscar profissionais
            </ButtonLink>
          }
        />
      </Container>
    )
  }

  const trackContact = (type: ContactEventType) => void recordProfileEvent(professional.id, type)
  return <ProfessionalProfileContent professional={professional} onContactClick={trackContact} />
}
