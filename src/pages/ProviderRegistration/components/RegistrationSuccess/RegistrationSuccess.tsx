import { useEffect, useRef } from 'react'
import { ButtonLink } from '../../../../components/Button'
import { Icon } from '../../../../components/Icon'
import { ROUTES } from '../../../../config/app'
import { TRIAL_DAYS } from '../../../../config/subscription'
import { useAuth } from '../../../../hooks/useAuth'
import { getFirstName } from '../../../../utils/text'
import styles from './RegistrationSuccess.module.scss'

interface RegistrationSuccessProps {
  name: string
}

export function RegistrationSuccess({ name }: RegistrationSuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { isAuthenticated } = useAuth()

  // Leva o foco para a mensagem, para leitores de tela anunciarem a conclusão.
  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div className={styles.success}>
      <span className={styles.icon}>
        <Icon name="check" size={36} strokeWidth={2.6} />
      </span>
      <h2 ref={headingRef} tabIndex={-1} className={styles.title}>
        Perfil criado com sucesso!
      </h2>
      <p className={styles.text}>
        Parabéns, {getFirstName(name)}! Seu perfil profissional foi criado. Revise suas informações no painel e, quando
        estiver tudo pronto, ative o perfil: você terá {TRIAL_DAYS} dias gratuitos para os clientes encontrarem seus
        serviços e falarem com você pelo WhatsApp.
      </p>
      <p className={styles.note}>
        <Icon name="alert" size={16} />
        Versão de demonstração: os dados ficam salvos apenas neste navegador.
      </p>
      <div className={styles.actions}>
        {isAuthenticated ? (
          <ButtonLink to={ROUTES.panel.root} icon="layoutGrid">
            Acessar meu painel
          </ButtonLink>
        ) : (
          <ButtonLink to={ROUTES.login} icon="logIn">
            Entrar na minha conta
          </ButtonLink>
        )}
        <ButtonLink to={ROUTES.home} variant="secondary" icon="arrowLeft">
          Voltar para o início
        </ButtonLink>
      </div>
    </div>
  )
}
