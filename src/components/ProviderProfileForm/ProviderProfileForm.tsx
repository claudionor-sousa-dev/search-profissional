import { useState, type FormEvent } from 'react'
import { BRAZILIAN_STATES, COVERAGE_OPTIONS } from '../../config/registrationOptions'
import type {
  ProviderAccount,
  ProviderAdminPatch,
  ProviderProfileFormValues,
} from '../../interfaces/ProviderAccountInterface'
import type { ProviderType } from '../../interfaces/ProfessionalInterface'
import { maskCep, maskCnpj, maskCpf, maskPhone } from '../../utils/masks'
import { PROFILE_LIMITS, toProfileFormValues, toProfilePatch, validateProfileForm } from '../../utils/providerProfileForm'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { RadioCardGroup } from '../RadioCardGroup'
import { SectionCard } from '../SectionCard'
import { SelectField } from '../SelectField'
import { TagSelector } from '../TagSelector'
import { TextAreaField } from '../TextAreaField'
import { TextField } from '../TextField'
import styles from './ProviderProfileForm.module.scss'

interface ProviderProfileFormProps {
  account: ProviderAccount
  /** Administrador pode alterar o e-mail aqui; o prestador altera em Configurações. */
  canEditEmail: boolean
  /** Deve tratar os próprios erros e resolver `true` quando salvar com sucesso. */
  onSubmit: (patch: ProviderAdminPatch) => Promise<boolean>
}

const TYPE_OPTIONS: { value: ProviderType; label: string; description: string; icon: 'user' | 'building' }[] = [
  { value: 'autonomo', label: 'Profissional autônomo', description: 'Pessoa física (CPF)', icon: 'user' },
  { value: 'empresa', label: 'Empresa', description: 'Pessoa jurídica (CNPJ)', icon: 'building' },
]

const fieldId = (field: keyof ProviderProfileFormValues) => `profile-${field}`

/** Formulário de dados cadastrais do prestador (usado pelo prestador e pelo administrador). */
export function ProviderProfileForm({ account, canEditEmail, onSubmit }: ProviderProfileFormProps) {
  const [initial, setInitial] = useState(() => toProfileFormValues(account))
  const [values, setValues] = useState(initial)
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)

  const errors = submitted ? validateProfileForm(values, canEditEmail) : {}
  const isDirty = JSON.stringify(values) !== JSON.stringify(initial)
  const isCompany = values.type === 'empresa'

  function update<K extends keyof ProviderProfileFormValues>(field: K, value: ProviderProfileFormValues[K]) {
    setValues((current) => {
      const next = { ...current, [field]: value }
      if (field === 'type' && value !== current.type) next.document = ''
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    const currentErrors = validateProfileForm(values, canEditEmail)
    const firstInvalid = Object.keys(currentErrors)[0] as keyof ProviderProfileFormValues | undefined
    if (firstInvalid) {
      const element = document.getElementById(fieldId(firstInvalid))
      const focusable = element?.matches('input, select, textarea') ? element : element?.querySelector<HTMLElement>('input, select, textarea, button')
      focusable?.focus()
      return
    }

    setSaving(true)
    try {
      const saved = await onSubmit(toProfilePatch(values, canEditEmail))
      if (saved) {
        setInitial(values)
        setSubmitted(false)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <SectionCard title="Identificação" description="Como você aparece para os clientes.">
        <div className={styles.grid}>
          <RadioCardGroup
            id={fieldId('type')}
            name="profile-type"
            legend="Tipo de cadastro"
            options={TYPE_OPTIONS}
            value={values.type}
            onChange={(value) => update('type', value)}
            className={styles.full}
          />
          <TextField
            id={fieldId('name')}
            label={isCompany ? 'Razão social ou nome da empresa' : 'Nome completo'}
            value={values.name}
            onChange={(event) => update('name', event.target.value)}
            error={errors.name}
            autoComplete={isCompany ? 'organization' : 'name'}
            maxLength={100}
          />
          <TextField
            id={fieldId('businessName')}
            label="Nome comercial"
            optional
            value={values.businessName}
            onChange={(event) => update('businessName', event.target.value)}
            hint="Se preenchido, é o nome exibido no seu perfil."
            maxLength={80}
          />
          <TextField
            id={fieldId('document')}
            label={isCompany ? 'CNPJ' : 'CPF'}
            value={values.document}
            onChange={(event) => update('document', isCompany ? maskCnpj(event.target.value) : maskCpf(event.target.value))}
            error={errors.document}
            inputMode={isCompany ? 'text' : 'numeric'}
            placeholder={isCompany ? '00.000.000/0000-00' : '000.000.000-00'}
            hint="Não é exibido publicamente."
          />
        </div>
      </SectionCard>

      <SectionCard title="Contato" description="Telefone e WhatsApp aparecem no seu perfil público.">
        <div className={styles.grid}>
          {canEditEmail ? (
            <TextField
              id={fieldId('email')}
              label="E-mail de acesso"
              type="email"
              value={values.email}
              onChange={(event) => update('email', event.target.value)}
              error={errors.email}
              className={styles.full}
            />
          ) : (
            <p className={[styles.readonly, styles.full].join(' ')}>
              <Icon name="mail" size={18} />
              <span>
                E-mail de acesso: <strong>{account.email}</strong>. Para alterá-lo, acesse Configurações.
              </span>
            </p>
          )}
          <TextField
            id={fieldId('phone')}
            label="Telefone"
            type="tel"
            inputMode="tel"
            value={values.phone}
            onChange={(event) => update('phone', maskPhone(event.target.value))}
            error={errors.phone}
            placeholder="(00) 00000-0000"
          />
          <TextField
            id={fieldId('whatsapp')}
            label="WhatsApp"
            type="tel"
            inputMode="tel"
            value={values.whatsapp}
            onChange={(event) => update('whatsapp', maskPhone(event.target.value))}
            error={errors.whatsapp}
            placeholder="(00) 90000-0000"
            hint="Número usado no botão de contato."
          />
        </div>
      </SectionCard>

      <SectionCard title="Apresentação profissional" description="Textos exibidos no seu perfil e nos resultados de busca.">
        <div className={styles.grid}>
          <TextField
            id={fieldId('specialty')}
            label="Especialidade"
            value={values.specialty}
            onChange={(event) => update('specialty', event.target.value)}
            error={errors.specialty}
            placeholder="Ex.: Eletricista residencial e predial"
            maxLength={PROFILE_LIMITS.specialty}
          />
          <TextField
            id={fieldId('yearsOfExperience')}
            label="Anos de experiência"
            type="number"
            inputMode="numeric"
            min={0}
            max={PROFILE_LIMITS.maxExperience}
            value={values.yearsOfExperience}
            onChange={(event) => update('yearsOfExperience', event.target.value)}
            error={errors.yearsOfExperience}
          />
          <TextAreaField
            id={fieldId('summary')}
            label="Resumo"
            value={values.summary}
            onChange={(event) => update('summary', event.target.value)}
            error={errors.summary}
            hint="Aparece nos cartões dos resultados de busca."
            maxLength={PROFILE_LIMITS.summary}
            showCounter
            rows={2}
            className={styles.full}
          />
          <TextAreaField
            id={fieldId('about')}
            label="Descrição profissional"
            value={values.about}
            onChange={(event) => update('about', event.target.value)}
            error={errors.about}
            hint="Conte sua experiência, diferenciais e como trabalha."
            maxLength={PROFILE_LIMITS.about.max}
            showCounter
            rows={5}
            className={styles.full}
          />
        </div>
      </SectionCard>

      <SectionCard title="Localização e atendimento" description="Ajuda os clientes da sua região a encontrar você.">
        <div className={styles.grid}>
          <TextField
            id={fieldId('cep')}
            label="CEP"
            optional
            inputMode="numeric"
            value={values.cep}
            onChange={(event) => update('cep', maskCep(event.target.value))}
            error={errors.cep}
            placeholder="00000-000"
          />
          <SelectField
            id={fieldId('state')}
            label="Estado"
            options={BRAZILIAN_STATES}
            placeholder="Selecione"
            value={values.state}
            onChange={(event) => update('state', event.target.value)}
            error={errors.state}
          />
          <TextField
            id={fieldId('city')}
            label="Cidade"
            value={values.city}
            onChange={(event) => update('city', event.target.value)}
            error={errors.city}
            autoComplete="address-level2"
          />
          <TextField
            id={fieldId('neighborhood')}
            label="Bairro"
            optional
            value={values.neighborhood}
            onChange={(event) => update('neighborhood', event.target.value)}
          />
          <RadioCardGroup
            id={fieldId('coverage')}
            name="profile-coverage"
            legend="Onde você atende"
            options={COVERAGE_OPTIONS}
            value={values.coverage}
            onChange={(value) => update('coverage', value)}
            className={styles.full}
          />
          <TagSelector
            id={fieldId('serviceAreas')}
            legend="Regiões de atendimento"
            suggestions={[]}
            selected={values.serviceAreas}
            onChange={(areas) => update('serviceAreas', areas)}
            max={PROFILE_LIMITS.maxServiceAreas}
            error={errors.serviceAreas}
            hint="Bairros, zonas ou cidades vizinhas. Ex.: Zona Sul, Santo André."
            customPlaceholder="Digite uma região e pressione Enter"
            customLabel="Adicionar região"
            className={styles.full}
          />
        </div>
      </SectionCard>

      <div className={styles.actions}>
        {isDirty && !saving && <span className={styles.dirty}>Você tem alterações não salvas.</span>}
        <Button variant="secondary" onClick={() => setValues(initial)} disabled={!isDirty || saving}>
          Descartar
        </Button>
        <Button type="submit" icon="check" disabled={!isDirty || saving} aria-busy={saving}>
          {saving ? 'Salvando…' : 'Salvar alterações'}
        </Button>
      </div>
    </form>
  )
}
