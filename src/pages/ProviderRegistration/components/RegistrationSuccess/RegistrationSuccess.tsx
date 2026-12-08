import { useEffect, useRef } from 'react'
import { ButtonLink } from '../../../../components/Button'
import { Icon } from '../../../../components/Icon'
import { ROUTES } from '../../../../config/app'
import styles from './RegistrationSuccess.module.scss'

interface RegistrationSuccessProps {
  name: string
}

export function RegistrationSuccess({ name }: RegistrationSuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstName = name.trim().split(' ')[0]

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
        Parabéns, {firstName}! Seu perfil profissional foi criado. Agora os clientes da sua região poderão encontrar
        seus serviços e falar com você diretamente pelo WhatsApp.
      </p>
      <p className={styles.note}>
        <Icon name="alert" size={16} />
        Versão de demonstração: os dados ainda não são enviados a um servidor.
      </p>
      <div className={styles.actions}>
        <ButtonLink to={ROUTES.home} icon="arrowLeft">
          Voltar para o início
        </ButtonLink>
        <ButtonLink to={ROUTES.search} variant="secondary" icon="search">
          Ver profissionais
        </ButtonLink>
      </div>
    </div>
  )
}
