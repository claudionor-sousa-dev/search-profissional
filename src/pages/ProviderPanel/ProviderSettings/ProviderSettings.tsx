import { useCallback, useState, type FormEvent } from 'react'
import { Button } from '../../../components/Button'
import { ChangePasswordForm } from '../../../components/ChangePasswordForm'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { Icon } from '../../../components/Icon'
import { PageHeader } from '../../../components/PageHeader'
import { PasswordField } from '../../../components/PasswordField'
import { SectionCard } from '../../../components/SectionCard'
import { Skeleton } from '../../../components/Skeleton'
import { Switch } from '../../../components/Switch'
import { TextField } from '../../../components/TextField'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useProviderPanel } from '../../../hooks/useProviderPanel'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { showToast } from '../../../hooks/useToast'
import { getErrorMessage } from '../../../services/errors'
import { getPlatformSettings } from '../../../services/platformService'
import { changeMyEmail } from '../../../services/providerAccountService'
import { isValidEmail, normalizeEmail } from '../../../utils/validators'
import styles from './ProviderSettings.module.scss'

function ChangeEmailForm() {
  const { account, replaceAccount } = useProviderPanel()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    if (!isValidEmail(email)) nextErrors.email = 'Informe um e-mail válido.'
    else if (normalizeEmail(email) === account.email) nextErrors.email = 'Este já é o seu e-mail atual.'
    if (!password) nextErrors.password = 'Confirme com a sua senha.'
    setErrors(nextErrors)
    if (nextErrors.email || nextErrors.password) return

    setSaving(true)
    try {
      replaceAccount(await changeMyEmail(email, password))
      showToast('E-mail de acesso alterado.')
      setEmail('')
      setPassword('')
    } catch (error) {
      const message = getErrorMessage(error)
      setErrors(message.toLowerCase().includes('senha') ? { password: message } : { email: message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <TextField
        id="settings-new-email"
        label="Novo e-mail"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={errors.email}
      />
      <PasswordField
        id="settings-email-password"
        label="Senha atual"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />
      <div className={styles.actions}>
        <Button type="submit" icon="mail" disabled={saving} aria-busy={saving}>
          {saving ? 'Salvando…' : 'Alterar e-mail'}
        </Button>
      </div>
    </form>
  )
}

export function ProviderSettings() {
  useDocumentTitle('Configurações')
  const { account, saveAccount } = useProviderPanel()
  const loadSettings = useCallback(() => getPlatformSettings(), [])
  const settings = useRemoteData(loadSettings)
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const [saving, setSaving] = useState(false)

  async function setActive(active: boolean) {
    setSaving(true)
    const ok = await saveAccount({ active }, active ? 'Seu perfil está visível para os clientes.' : 'Seu perfil foi desativado.')
    setSaving(false)
    if (ok) setConfirmDeactivate(false)
  }

  return (
    <>
      <PageHeader title="Configurações" description="Visibilidade do perfil e dados de acesso à sua conta." />
      <div className={styles.stack}>
        <SectionCard title="Visibilidade do perfil">
          <Switch
            id="settings-active"
            label={account.active ? 'Perfil ativo' : 'Perfil inativo'}
            description={
              account.active
                ? 'Seu perfil aparece nas buscas e pode ser acessado pelos clientes.'
                : 'Seu perfil está oculto. Ative para voltar a receber contatos.'
            }
            checked={account.active}
            disabled={saving}
            onChange={(checked) => (checked ? void setActive(true) : setConfirmDeactivate(true))}
          />
        </SectionCard>

        <SectionCard title="E-mail de acesso" description={<>E-mail atual: <strong>{account.email}</strong></>}>
          {settings.state.status === 'loading' && <Skeleton height={48} />}
          {settings.data?.allowProviderEmailChange && <ChangeEmailForm />}
          {settings.data && !settings.data.allowProviderEmailChange && (
            <p className={styles.notice}>
              <Icon name="lock" size={18} />
              A alteração de e-mail está temporariamente desativada pela administração. Fale com o suporte se precisar mudar.
            </p>
          )}
          {settings.state.status === 'error' && (
            <p className={styles.notice}>Não foi possível verificar esta opção agora. Recarregue a página.</p>
          )}
        </SectionCard>

        <SectionCard title="Alterar senha" description="Use pelo menos 8 caracteres, com letras e números.">
          <ChangePasswordForm />
        </SectionCard>
      </div>

      <ConfirmDialog
        open={confirmDeactivate}
        title="Desativar seu perfil?"
        description="Seu perfil deixará de aparecer nas buscas e na página pública. Você pode reativá-lo quando quiser."
        confirmLabel="Desativar perfil"
        tone="danger"
        busy={saving}
        onConfirm={() => void setActive(false)}
        onCancel={() => setConfirmDeactivate(false)}
      />
    </>
  )
}
