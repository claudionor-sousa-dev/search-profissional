import { useState } from 'react'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { PageHeader } from '../../../components/PageHeader'
import { ProfilePhotoEditor } from '../../../components/ProfilePhotoEditor'
import { ProviderProfileForm } from '../../../components/ProviderProfileForm'
import { SectionCard } from '../../../components/SectionCard'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useProviderPanel } from '../../../hooks/useProviderPanel'
import type { ProviderAdminPatch } from '../../../interfaces/ProviderAccountInterface'
import { hasIdentityChanged, isVerificationAtStake } from '../../../utils/verification'
import styles from './ProviderProfileEdit.module.scss'

interface PendingSave {
  patch: ProviderAdminPatch
  resolve: (saved: boolean) => void
}

export function ProviderProfileEdit() {
  useDocumentTitle('Meu perfil')
  const { account, saveAccount } = useProviderPanel()
  const [pending, setPending] = useState<PendingSave | null>(null)
  const [busy, setBusy] = useState(false)
  const verificationStatus = account.verification.status

  /** Alterar nome, tipo ou CPF/CNPJ remove a verificação (RN-03): pede confirmação antes de salvar. */
  function handleSubmit(patch: ProviderAdminPatch): Promise<boolean> {
    if (isVerificationAtStake(verificationStatus) && hasIdentityChanged(account, patch)) {
      return new Promise((resolve) => setPending({ patch, resolve }))
    }
    return saveAccount(patch, 'Perfil atualizado com sucesso.')
  }

  async function confirmSave() {
    if (!pending) return
    setBusy(true)
    const saved = await saveAccount(
      pending.patch,
      'Perfil atualizado. Solicite a verificação novamente na visão geral do painel.',
    )
    setBusy(false)
    pending.resolve(saved)
    setPending(null)
  }

  function cancelSave() {
    pending?.resolve(false)
    setPending(null)
  }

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
        <ProviderProfileForm key={account.id} account={account} canEditEmail={false} onSubmit={handleSubmit} />
      </div>

      <ConfirmDialog
        open={pending !== null}
        title={verificationStatus === 'verificado' ? 'Remover o selo de verificado?' : 'Cancelar o pedido de verificação?'}
        description={
          verificationStatus === 'verificado'
            ? 'Você alterou nome, tipo de cadastro ou CPF/CNPJ. Ao salvar, seu perfil deixa de exibir o selo Perfil verificado e será preciso solicitar a verificação de novo.'
            : 'Você alterou nome, tipo de cadastro ou CPF/CNPJ. Ao salvar, o pedido de verificação em análise será cancelado e será preciso solicitar de novo.'
        }
        confirmLabel="Salvar mesmo assim"
        tone="danger"
        busy={busy}
        onConfirm={confirmSave}
        onCancel={cancelSave}
      />
    </>
  )
}
