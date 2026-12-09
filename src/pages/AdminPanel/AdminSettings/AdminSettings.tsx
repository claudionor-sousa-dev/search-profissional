import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../../components/Button'
import { ChangePasswordForm } from '../../../components/ChangePasswordForm'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { SectionCard } from '../../../components/SectionCard'
import { SelectField } from '../../../components/SelectField'
import { StatusMessage } from '../../../components/StatusMessage'
import { Switch } from '../../../components/Switch'
import { ROUTES } from '../../../config/app'
import { useAuth } from '../../../hooks/useAuth'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { showToast } from '../../../hooks/useToast'
import type { PlatformSettings } from '../../../interfaces/PlatformInterface'
import { getErrorMessage } from '../../../services/errors'
import { getPlatformSettings, resetDemoData, updatePlatformSettings } from '../../../services/platformService'
import styles from './AdminSettings.module.scss'

const RECENT_DAYS_OPTIONS = [7, 15, 30, 60, 90].map((days) => ({ value: String(days), label: `Últimos ${days} dias` }))

function PlatformRulesForm({ initial }: { initial: PlatformSettings }) {
  const [saved, setSaved] = useState(initial)
  const [values, setValues] = useState(initial)
  const [saving, setSaving] = useState(false)
  const isDirty = JSON.stringify(values) !== JSON.stringify(saved)

  async function handleSave() {
    setSaving(true)
    try {
      setSaved(await updatePlatformSettings(values))
      showToast('Configurações salvas.')
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.rules}>
      <Switch
        id="settings-email-change"
        label="Prestadores podem alterar o e-mail de acesso"
        description="Quando desativado, a troca de e-mail só pode ser feita por um administrador."
        checked={values.allowProviderEmailChange}
        onChange={(allowProviderEmailChange) => setValues({ ...values, allowProviderEmailChange })}
      />
      <SelectField
        id="settings-recent-days"
        label="Período de “cadastros recentes” no dashboard"
        options={RECENT_DAYS_OPTIONS}
        value={String(values.recentSignupDays)}
        onChange={(event) => setValues({ ...values, recentSignupDays: Number(event.target.value) })}
        className={styles.select}
      />
      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => setValues(saved)} disabled={!isDirty || saving}>
          Descartar
        </Button>
        <Button icon="check" onClick={() => void handleSave()} disabled={!isDirty || saving} aria-busy={saving}>
          {saving ? 'Salvando…' : 'Salvar configurações'}
        </Button>
      </div>
    </div>
  )
}

export function AdminSettings() {
  useDocumentTitle('Configurações')
  const { state, data, reload } = useRemoteData(getPlatformSettings)
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetting, setResetting] = useState(false)

  async function handleReset() {
    setResetting(true)
    try {
      await resetDemoData()
      // A base volta ao estado inicial: entra de novo para garantir uma sessão válida.
      logout()
      navigate(ROUTES.login, { replace: true })
      showToast('Dados de demonstração restaurados. Entre novamente.', 'info')
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
      setResetting(false)
    }
  }

  return (
    <>
      <PageHeader title="Configurações" description="Regras gerais da plataforma e dados da sua conta." />
      <div className={styles.stack}>
        <SectionCard title="Regras da plataforma">
          {state.status === 'loading' && <LoadingState />}
          {state.status === 'error' && (
            <StatusMessage
              tone="error"
              icon="alert"
              title="Não foi possível carregar as configurações"
              action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
            />
          )}
          {data && <PlatformRulesForm initial={data} />}
        </SectionCard>

        <SectionCard title="Minha senha" description="Use pelo menos 8 caracteres, com letras e números.">
          <ChangePasswordForm />
        </SectionCard>

        <SectionCard
          title="Dados de demonstração"
          description="Restaura prestadores, categorias, usuários e configurações originais. Útil para repetir apresentações."
        >
          <Button variant="danger" icon="refresh" onClick={() => setConfirmReset(true)}>
            Restaurar dados originais
          </Button>
        </SectionCard>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Restaurar dados de demonstração?"
        description="Todas as alterações feitas neste navegador (cadastros, edições, categorias e usuários) serão descartadas."
        confirmLabel="Restaurar dados"
        tone="danger"
        busy={resetting}
        onConfirm={() => void handleReset()}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  )
}
