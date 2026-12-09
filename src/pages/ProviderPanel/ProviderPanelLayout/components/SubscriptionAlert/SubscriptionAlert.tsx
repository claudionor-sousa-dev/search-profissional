import { useLocation } from 'react-router-dom'
import { ButtonLink } from '../../../../../components/Button'
import { NoticeBanner } from '../../../../../components/NoticeBanner'
import { ROUTES } from '../../../../../config/app'
import type { MySubscriptionData, SubscriptionAccess } from '../../../../../interfaces/SubscriptionInterface'
import { getSubscriptionNotice } from '../../../../../utils/subscriptionNotice'
import styles from './SubscriptionAlert.module.scss'

interface SubscriptionAlertProps {
  subscription: MySubscriptionData
  access: SubscriptionAccess
  profileActive: boolean
}

/**
 * Aviso da assinatura no topo das páginas do painel. Situações sem pendência
 * (assinatura ativa) não geram aviso aqui; a página "Minha assinatura" mostra os detalhes.
 */
export function SubscriptionAlert({ subscription, access, profileActive }: SubscriptionAlertProps) {
  const { pathname } = useLocation()
  if (pathname === ROUTES.panel.subscription) return null

  const notice = getSubscriptionNotice({ ...subscription, access, profileActive })
  if (notice.tone === 'success') return null

  const action =
    notice.action === 'subscribe' ? (
      <ButtonLink to={ROUTES.panel.subscription} size="sm" icon="creditCard">
        Assinar agora
      </ButtonLink>
    ) : notice.action === 'activate' && pathname !== ROUTES.panel.root ? (
      <ButtonLink to={ROUTES.panel.root} size="sm" icon="power">
        Ativar meu perfil
      </ButtonLink>
    ) : null

  return (
    <NoticeBanner tone={notice.tone} icon={notice.icon} title={notice.title} action={action} className={styles.alert}>
      {notice.message}
    </NoticeBanner>
  )
}
