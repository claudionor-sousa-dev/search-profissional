import { ButtonAnchor, ButtonLink } from '../../../components/Button'
import { Icon } from '../../../components/Icon'
import { PageHeader } from '../../../components/PageHeader'
import { ROUTES } from '../../../config/app'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useProviderPanel } from '../../../hooks/useProviderPanel'
import { toProfessional } from '../../../utils/providerMapper'
import { ProfessionalProfileContent } from '../../ProfessionalProfile'
import styles from './ProviderPreview.module.scss'

/** Mostra o perfil exatamente como os clientes veem (inclusive quando está inativo). */
export function ProviderPreview() {
  useDocumentTitle('Visualizar perfil')
  const { account, categories, access } = useProviderPanel()
  const professional = toProfessional(account, categories)

  return (
    <>
      <PageHeader
        title="Como os clientes veem seu perfil"
        back={{ to: ROUTES.panel.root, label: 'Voltar para a visão geral' }}
        actions={
          <>
            <ButtonLink to={ROUTES.panel.profile} variant="secondary" icon="pencil">
              Editar perfil
            </ButtonLink>
            {account.active && (
              <ButtonAnchor href={ROUTES.professional(account.slug)} target="_blank" rel="noopener" icon="externalLink">
                Abrir página pública
              </ButtonAnchor>
            )}
          </>
        }
      />

      <p className={[styles.banner, account.active ? styles.active : styles.inactive].join(' ')} role="status">
        <Icon name={account.active ? 'eye' : 'eyeOff'} size={18} />
        {account.active
          ? 'Seu perfil está ativo: esta é a página que os clientes encontram.'
          : access.canPublish || access.trialAvailable
            ? 'Seu perfil está inativo: apenas você vê esta pré-visualização. Ative-o na visão geral do painel.'
            : 'Seu perfil está inativo: apenas você vê esta pré-visualização. Assine o Plano Profissional para voltar a aparecer.'}
      </p>

      <div className={styles.frame}>
        <ProfessionalProfileContent professional={professional} />
      </div>
    </>
  )
}
