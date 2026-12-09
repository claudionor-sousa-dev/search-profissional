import { PageHeader } from '../../../components/PageHeader'
import { ProfilePhotoEditor } from '../../../components/ProfilePhotoEditor'
import { ProviderProfileForm } from '../../../components/ProviderProfileForm'
import { SectionCard } from '../../../components/SectionCard'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useProviderPanel } from '../../../hooks/useProviderPanel'
import styles from './ProviderProfileEdit.module.scss'

export function ProviderProfileEdit() {
  useDocumentTitle('Meu perfil')
  const { account, saveAccount } = useProviderPanel()

  return (
    <>
      <PageHeader
        title="Meu perfil"
        description="Mantenha seus dados atualizados: é assim que os clientes conhecem e contatam você."
      />
      <div className={styles.stack}>
        <SectionCard title={account.type === 'empresa' ? 'Logotipo' : 'Foto de perfil'}>
          <ProfilePhotoEditor
            id="provider-photo"
            name={account.businessName || account.name}
            type={account.type}
            photoUrl={account.photoUrl}
            onChange={(photoUrl) =>
              saveAccount({ photoUrl }, photoUrl ? 'Imagem de perfil atualizada.' : 'Imagem de perfil removida.')
            }
          />
        </SectionCard>
        <ProviderProfileForm
          key={account.id}
          account={account}
          canEditEmail={false}
          onSubmit={(patch) => saveAccount(patch, 'Perfil atualizado com sucesso.')}
        />
      </div>
    </>
  )
}
