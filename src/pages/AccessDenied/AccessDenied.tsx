import { ButtonLink } from '../../components/Button'
import { Container } from '../../components/Container'
import { StatusMessage } from '../../components/StatusMessage'
import { ROUTES } from '../../config/app'
import { ROLE_HOME } from '../../config/navigation'
import { useAuth } from '../../hooks/useAuth'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import styles from './AccessDenied.module.scss'

/** Exibida quando um usuário autenticado tenta abrir uma área de outro perfil. */
export function AccessDenied() {
  useDocumentTitle('Acesso negado')
  const { user } = useAuth()

  return (
    <Container className={styles.page}>
      <StatusMessage
        tone="error"
        icon="lock"
        title="Você não tem permissão para acessar esta área"
        description="Esta página é restrita a outro tipo de conta. Se acredita que isso é um erro, fale com a administração da plataforma."
        action={
          <ButtonLink to={user ? ROLE_HOME[user.role] : ROUTES.home} icon="arrowLeft">
            {user ? 'Ir para o meu painel' : 'Voltar para o início'}
          </ButtonLink>
        }
      />
    </Container>
  )
}
