import { ROUTES } from '../../config/app'
import { ButtonLink } from '../../components/Button'
import { Container } from '../../components/Container'
import { StatusMessage } from '../../components/StatusMessage'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import styles from './NotFound.module.scss'

export function NotFound() {
  useDocumentTitle('Página não encontrada')

  return (
    <Container className={styles.page}>
      <StatusMessage
        icon="mapPin"
        title="Página não encontrada"
        description="O endereço que você acessou não existe ou foi alterado."
        action={
          <ButtonLink to={ROUTES.home} icon="arrowLeft">
            Voltar para o início
          </ButtonLink>
        }
      />
    </Container>
  )
}
