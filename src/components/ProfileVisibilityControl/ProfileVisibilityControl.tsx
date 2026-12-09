import { useState, type ReactNode } from 'react'
import { ROUTES } from '../../config/app'
import { TRIAL_DAYS } from '../../config/subscription'
import { SubscriptionStatus, type SubscriptionAccess } from '../../interfaces/SubscriptionInterface'
import { Button, ButtonLink } from '../Button'
import { ConfirmDialog } from '../ConfirmDialog'
import { Switch } from '../Switch'
import styles from './ProfileVisibilityControl.module.scss'

interface ProfileVisibilityControlProps {
  id: string
  profileActive: boolean
  access: SubscriptionAccess
  /** Salva a mudança. Resolve `true` em caso de sucesso. */
  onChange: (active: boolean) => Promise<boolean>
  label?: ReactNode
  description?: ReactNode
  className?: string
}

/**
 * Ativa ou desativa o perfil público respeitando a assinatura:
 * - na primeira ativação, confirma o início do período gratuito;
 * - sem teste válido nem assinatura, a ativação fica bloqueada com a chamada para assinar.
 * A regra definitiva é aplicada no serviço (e, no futuro, no servidor).
 */
export function ProfileVisibilityControl({
  id,
  profileActive,
  access,
  onChange,
  label = 'Perfil visível para os clientes',
  description,
  className,
}: ProfileVisibilityControlProps) {
  const [confirm, setConfirm] = useState<'activate' | 'deactivate' | null>(null)
  const [saving, setSaving] = useState(false)

  async function save(active: boolean) {
    setSaving(true)
    const ok = await onChange(active)
    setSaving(false)
    if (ok) setConfirm(null)
  }

  const dialogs = (
    <>
      <ConfirmDialog
        open={confirm === 'activate'}
        title="Ativar seu perfil?"
        description={
          <>
            Seu perfil passará a aparecer nas buscas e seu <strong>período gratuito de {TRIAL_DAYS} dias</strong> começa
            agora. O período gratuito é concedido uma única vez e não reinicia se você desativar e ativar o perfil de novo.
          </>
        }
        confirmLabel="Ativar e iniciar teste"
        busy={saving}
        onConfirm={() => void save(true)}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'deactivate'}
        title="Desativar seu perfil?"
        description={
          access.status === SubscriptionStatus.Trial
            ? 'Seu perfil deixará de aparecer nas buscas. Atenção: o período gratuito continua contando enquanto o perfil estiver desativado.'
            : 'Seu perfil deixará de aparecer nas buscas e na página pública. Você pode reativá-lo quando quiser.'
        }
        confirmLabel="Desativar perfil"
        tone="danger"
        busy={saving}
        onConfirm={() => void save(false)}
        onCancel={() => setConfirm(null)}
      />
    </>
  )

  // Nunca ativou: botão explícito, porque a ativação inicia o período gratuito.
  if (!profileActive && access.trialAvailable) {
    return (
      <div className={[styles.box, className].filter(Boolean).join(' ')}>
        <p className={styles.text}>
          Seu perfil ainda não está público. Ao ativar, você ganha <strong>{TRIAL_DAYS} dias gratuitos</strong> para divulgar
          seus serviços.
        </p>
        <Button icon="power" onClick={() => setConfirm('activate')} disabled={saving}>
          Ativar meu perfil
        </Button>
        {dialogs}
      </div>
    )
  }

  // Sem acesso: não é possível ativar até contratar (ou renovar) o plano.
  if (!profileActive && !access.canPublish) {
    return (
      <div className={[styles.box, className].filter(Boolean).join(' ')}>
        <Switch
          id={id}
          label={label}
          description="Para ativar o perfil, é preciso ter uma assinatura ativa."
          checked={false}
          disabled
          onChange={() => undefined}
        />
        {access.status !== SubscriptionStatus.PendingPayment && (
          <ButtonLink to={ROUTES.panel.subscription} icon="creditCard">
            Assinar agora
          </ButtonLink>
        )}
      </div>
    )
  }

  return (
    <>
      <Switch
        id={id}
        label={label}
        description={description}
        checked={profileActive}
        disabled={saving}
        onChange={(checked) => (checked ? void save(true) : setConfirm('deactivate'))}
        className={className}
      />
      {dialogs}
    </>
  )
}
