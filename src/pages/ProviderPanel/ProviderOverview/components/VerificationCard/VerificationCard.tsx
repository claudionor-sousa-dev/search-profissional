import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../../../../components/Button'
import { ConfirmDialog } from '../../../../../components/ConfirmDialog'
import { NoticeBanner } from '../../../../../components/NoticeBanner'
import { SectionCard } from '../../../../../components/SectionCard'
import { StatusBadge } from '../../../../../components/StatusBadge'
import { ROUTES } from '../../../../../config/app'
import { VERIFICATION_STATUS } from '../../../../../config/verificationOptions'
import { showToast } from '../../../../../hooks/useToast'
import type { ProviderAccount } from '../../../../../interfaces/ProviderAccountInterface'
import { getErrorMessage } from '../../../../../services/errors'
import { requestMyVerification } from '../../../../../services/verificationService'
import { formatDate } from '../../../../../utils/date'
import { formatProviderType } from '../../../../../utils/format'
import { canRequestVerification } from '../../../../../utils/verification'
import styles from './VerificationCard.module.scss'

interface VerificationCardProps {
  account: ProviderAccount
  /** Recebe o cadastro atualizado depois do pedido. */
  onRequested: (account: ProviderAccount) => void
}

/** Situação da verificação do perfil e pedido de análise, confirmando os dados já cadastrados. */
export function VerificationCard({ account, onRequested }: VerificationCardProps) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const { verification } = account
  const status = VERIFICATION_STATUS[verification.status]
  const canRequest = canRequestVerification(account)

  async function handleConfirm() {
    setBusy(true)
    try {
      const updated = await requestMyVerification()
      onRequested(updated)
      showToast('Pedido de verificação enviado. Você verá o resultado aqui.')
      setConfirming(false)
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setBusy(false)
    }
  }

  const requestButton = (label: string) =>
    canRequest ? (
      <Button icon="shield" onClick={() => setConfirming(true)}>
        {label}
      </Button>
    ) : (
      <p className={styles.text}>
        Para solicitar, preencha o nome e o CPF/CNPJ em <Link to={ROUTES.panel.profile}>Editar perfil</Link>.
      </p>
    )

  return (
    <SectionCard
      title="Verificação do perfil"
      actions={
        <StatusBadge tone={status.tone} icon={status.icon}>
          {status.label}
        </StatusBadge>
      }
    >
      <div className={styles.body}>
        {verification.status === 'nao-solicitada' && (
          <>
            <p className={styles.text}>
              Perfis verificados exibem o selo <strong>Perfil verificado</strong> na busca e no perfil público. A
              equipe confere seus dados cadastrais (nome e CPF/CNPJ); nenhum documento fica visível para os clientes.
            </p>
            {requestButton('Solicitar verificação')}
          </>
        )}

        {verification.status === 'em-analise' && (
          <p className={styles.text}>
            Pedido enviado em {verification.requestedAt ? formatDate(verification.requestedAt) : '—'}. A equipe está
            conferindo seus dados e o resultado aparecerá aqui.
          </p>
        )}

        {verification.status === 'verificado' && (
          <p className={styles.text}>
            Seu perfil exibe o selo <strong>Perfil verificado</strong>
            {verification.reviewedAt ? ` desde ${formatDate(verification.reviewedAt)}` : ''}. Se você alterar o nome,
            o tipo de cadastro ou o CPF/CNPJ, o selo será removido e será preciso solicitar de novo.
          </p>
        )}

        {verification.status === 'rejeitado' && (
          <>
            <NoticeBanner tone="danger" title="Pedido não aprovado">
              {verification.rejectionReason ?? 'Revise seus dados cadastrais e solicite novamente.'}
            </NoticeBanner>
            {requestButton('Solicitar novamente')}
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        title="Confirme seus dados"
        description={
          <>
            <p>A verificação confere os dados abaixo, como estão no seu cadastro. Estão corretos?</p>
            <dl className={styles.data}>
              <div>
                <dt>Nome</dt>
                <dd>{account.name}</dd>
              </div>
              <div>
                <dt>Tipo</dt>
                <dd>{formatProviderType(account.type)}</dd>
              </div>
              <div>
                <dt>{account.type === 'empresa' ? 'CNPJ' : 'CPF'}</dt>
                <dd>{account.document}</dd>
              </div>
            </dl>
          </>
        }
        confirmLabel="Confirmar e enviar"
        busy={busy}
        onConfirm={handleConfirm}
        onCancel={() => setConfirming(false)}
      />
    </SectionCard>
  )
}
