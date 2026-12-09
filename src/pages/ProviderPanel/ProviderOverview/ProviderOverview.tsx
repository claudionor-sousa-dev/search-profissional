import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../../components/Avatar'
import { ButtonLink } from '../../../components/Button'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { Icon, type IconName } from '../../../components/Icon'
import { PageHeader } from '../../../components/PageHeader'
import { SectionCard } from '../../../components/SectionCard'
import { StatusBadge } from '../../../components/StatusBadge'
import { Switch } from '../../../components/Switch'
import { ROUTES } from '../../../config/app'
import { COVERAGE_OPTIONS } from '../../../config/registrationOptions'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useProviderPanel } from '../../../hooks/useProviderPanel'
import { formatLocation, formatPhone, formatProviderType } from '../../../utils/format'
import { getProfileCompleteness } from '../../../utils/profileCompleteness'
import { getFirstName, pluralize } from '../../../utils/text'
import styles from './ProviderOverview.module.scss'

const SHORTCUTS: { to: string; icon: IconName; title: string; description: string }[] = [
  { to: ROUTES.panel.profile, icon: 'user', title: 'Editar perfil', description: 'Dados, contato e localização' },
  { to: ROUTES.panel.services, icon: 'briefcase', title: 'Gerenciar serviços', description: 'Serviços e categorias' },
  { to: ROUTES.panel.gallery, icon: 'image', title: 'Galeria de fotos', description: 'Mostre seus trabalhos' },
  { to: ROUTES.panel.settings, icon: 'settings', title: 'Configurações', description: 'E-mail, senha e visibilidade' },
]

export function ProviderOverview() {
  useDocumentTitle('Visão geral')
  const { account, categories, saveAccount } = useProviderPanel()
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const [saving, setSaving] = useState(false)

  const category = categories.find((item) => item.id === account.categoryId)
  const coverage = COVERAGE_OPTIONS.find((option) => option.value === account.coverage)
  const completeness = getProfileCompleteness(account)
  const displayName = account.businessName || account.name

  async function setActive(active: boolean) {
    setSaving(true)
    const ok = await saveAccount({ active }, active ? 'Seu perfil está visível para os clientes.' : 'Seu perfil foi desativado.')
    setSaving(false)
    if (ok) setConfirmDeactivate(false)
  }

  return (
    <>
      <PageHeader
        title={`Olá, ${getFirstName(account.name)}!`}
        description="Acompanhe seu perfil e mantenha suas informações sempre atualizadas."
        actions={
          <ButtonLink to={ROUTES.panel.preview} variant="secondary" icon="eye">
            Visualizar perfil público
          </ButtonLink>
        }
      />

      <div className={styles.grid}>
        <SectionCard className={styles.statusCard}>
          <div className={styles.statusHeader}>
            <span className={[styles.statusIcon, account.active ? styles.on : styles.off].join(' ')}>
              <Icon name={account.active ? 'eye' : 'eyeOff'} size={22} />
            </span>
            <div>
              <h2 className={styles.statusTitle}>
                Status do perfil:{' '}
                <StatusBadge tone={account.active ? 'success' : 'neutral'} dot>
                  {account.active ? 'Ativo' : 'Inativo'}
                </StatusBadge>
              </h2>
              <p className={styles.statusText}>
                {account.active
                  ? 'Seu perfil aparece nas buscas e os clientes podem entrar em contato.'
                  : 'Seu perfil está oculto: os clientes não conseguem encontrá-lo.'}
              </p>
            </div>
          </div>
          <Switch
            id="overview-active"
            label="Perfil visível para os clientes"
            checked={account.active}
            disabled={saving}
            onChange={(checked) => (checked ? void setActive(true) : setConfirmDeactivate(true))}
            className={styles.switch}
          />
        </SectionCard>

        <SectionCard title="Perfil completo" description="Perfis completos recebem mais contatos." className={styles.completeness}>
          <div className={styles.meter} role="meter" aria-valuenow={completeness.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Perfil completo">
            <span className={styles.meterFill} style={{ width: `${completeness.percent}%` }} />
          </div>
          <p className={styles.meterLabel}>{completeness.percent}% concluído</p>
          <ul className={styles.checklist}>
            {completeness.items.map((item) => (
              <li key={item.label} className={item.done ? styles.done : undefined}>
                <Icon name={item.done ? 'check' : 'plus'} size={16} strokeWidth={2.4} />
                {item.done ? item.label : <Link to={item.to}>{item.label}</Link>}
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <SectionCard
        title="Resumo do cadastro"
        actions={
          <ButtonLink to={ROUTES.panel.profile} variant="ghost" size="sm" icon="pencil">
            Editar
          </ButtonLink>
        }
        className={styles.summary}
      >
        <div className={styles.identity}>
          <Avatar name={displayName} photoUrl={account.photoUrl ?? undefined} size="lg" shape={account.type === 'empresa' ? 'square' : 'circle'} />
          <div>
            <p className={styles.name}>{displayName}</p>
            <p className={styles.specialty}>{account.specialty}</p>
          </div>
        </div>
        <dl className={styles.details}>
          <div>
            <dt>Tipo</dt>
            <dd>{formatProviderType(account.type)}</dd>
          </div>
          <div>
            <dt>Categoria principal</dt>
            <dd>{category?.name ?? 'Não definida'}</dd>
          </div>
          <div>
            <dt>Localização</dt>
            <dd>{formatLocation(account.location)}</dd>
          </div>
          <div>
            <dt>Atendimento</dt>
            <dd>{coverage?.label ?? '—'}</dd>
          </div>
          <div>
            <dt>Telefone</dt>
            <dd>{formatPhone(account.phone)}</dd>
          </div>
          <div>
            <dt>WhatsApp</dt>
            <dd>{formatPhone(account.whatsapp)}</dd>
          </div>
          <div>
            <dt>Serviços</dt>
            <dd>{pluralize(account.services.length, 'serviço', 'serviços')}</dd>
          </div>
          <div>
            <dt>Galeria</dt>
            <dd>{pluralize(account.gallery.length, 'foto', 'fotos')}</dd>
          </div>
        </dl>
      </SectionCard>

      <h2 className={styles.shortcutsTitle}>Atalhos</h2>
      <ul className={styles.shortcuts}>
        {SHORTCUTS.map((shortcut) => (
          <li key={shortcut.to}>
            <Link to={shortcut.to} className={styles.shortcut}>
              <span className={styles.shortcutIcon}>
                <Icon name={shortcut.icon} size={22} />
              </span>
              <span>
                <strong>{shortcut.title}</strong>
                <span>{shortcut.description}</span>
              </span>
              <Icon name="chevronRight" size={18} className={styles.shortcutArrow} />
            </Link>
          </li>
        ))}
      </ul>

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
