import { useState } from 'react'
import { Checkbox } from '../../../../components/Checkbox'
import { Icon } from '../../../../components/Icon'
import { PasswordChecklist } from '../../../../components/PasswordChecklist'
import { RadioCardGroup, type RadioCardOption } from '../../../../components/RadioCardGroup'
import { TextField } from '../../../../components/TextField'
import { getRegistrationFieldId as fieldId } from '../../../../hooks/useProviderRegistration'
import type { ProviderType } from '../../../../interfaces/ProfessionalInterface'
import type { RegistrationStepProps } from '../../../../interfaces/ProviderRegistrationInterface'
import { maskCnpj, maskCpf, maskPhone } from '../../../../utils/masks'
import { getEffectiveWhatsapp } from '../../../../utils/registrationValidation'
import styles from './PersonalStep.module.scss'

const PROVIDER_TYPE_OPTIONS: RadioCardOption<ProviderType>[] = [
  { value: 'autonomo', label: 'Profissional autônomo', description: 'Pessoa física, cadastro com CPF', icon: 'user' },
  { value: 'empresa', label: 'Empresa', description: 'Pessoa jurídica, cadastro com CNPJ', icon: 'building' },
]

export function PersonalStep({ data, errors, onChange, onBlur }: RegistrationStepProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isCompany = data.providerType === 'empresa'
  const passwordType = showPassword ? 'text' : 'password'

  const passwordToggle = (
    <button
      type="button"
      className={styles.passwordToggle}
      onClick={() => setShowPassword((value) => !value)}
      aria-pressed={showPassword}
    >
      <Icon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
      <span className="visually-hidden">{showPassword ? 'Ocultar senhas' : 'Mostrar senhas'}</span>
    </button>
  )

  return (
    <div className={styles.grid}>
      <RadioCardGroup
        id={fieldId('providerType')}
        name="providerType"
        legend="Tipo de cadastro"
        options={PROVIDER_TYPE_OPTIONS}
        value={data.providerType}
        onChange={(value) => onChange('providerType', value)}
        className={styles.full}
      />

      <TextField
        id={fieldId('name')}
        label={isCompany ? 'Nome da empresa' : 'Nome completo'}
        value={data.name}
        onChange={(event) => onChange('name', event.target.value)}
        onBlur={() => onBlur('name')}
        error={errors.name}
        autoComplete={isCompany ? 'organization' : 'name'}
        placeholder={isCompany ? 'Ex.: Silva Reformas Ltda.' : 'Ex.: Maria da Silva'}
        maxLength={120}
      />

      <TextField
        id={fieldId('document')}
        label={isCompany ? 'CNPJ' : 'CPF'}
        value={data.document}
        onChange={(event) => onChange('document', isCompany ? maskCnpj(event.target.value) : maskCpf(event.target.value))}
        onBlur={() => onBlur('document')}
        error={errors.document}
        isValid={!errors.document && data.document.length === (isCompany ? 18 : 14)}
        inputMode={isCompany ? 'text' : 'numeric'}
        autoCapitalize={isCompany ? 'characters' : 'off'}
        placeholder={isCompany ? '00.000.000/0000-00' : '000.000.000-00'}
        hint={isCompany ? 'Aceita o novo CNPJ alfanumérico.' : undefined}
      />

      <TextField
        id={fieldId('email')}
        type="email"
        label="E-mail"
        value={data.email}
        onChange={(event) => onChange('email', event.target.value)}
        onBlur={() => onBlur('email')}
        error={errors.email}
        autoComplete="email"
        placeholder="nome@exemplo.com"
        className={styles.full}
      />

      <TextField
        id={fieldId('phone')}
        type="tel"
        label="Telefone"
        value={data.phone}
        onChange={(event) => onChange('phone', maskPhone(event.target.value))}
        onBlur={() => onBlur('phone')}
        error={errors.phone}
        autoComplete="tel-national"
        inputMode="tel"
        placeholder="(00) 00000-0000"
      />

      <TextField
        id={fieldId('whatsapp')}
        type="tel"
        label="WhatsApp"
        value={getEffectiveWhatsapp(data)}
        onChange={(event) => onChange('whatsapp', maskPhone(event.target.value))}
        onBlur={() => onBlur('whatsapp')}
        error={errors.whatsapp}
        disabled={data.whatsappSameAsPhone}
        inputMode="tel"
        placeholder="(00) 90000-0000"
        hint="É por aqui que os clientes vão falar com você."
      />

      <Checkbox
        id={fieldId('whatsappSameAsPhone')}
        checked={data.whatsappSameAsPhone}
        onChange={(checked) => {
          onChange('whatsappSameAsPhone', checked)
          onBlur('whatsapp')
        }}
        className={styles.full}
      >
        O telefone informado também é WhatsApp
      </Checkbox>

      <TextField
        id={fieldId('password')}
        type={passwordType}
        label="Senha"
        value={data.password}
        onChange={(event) => onChange('password', event.target.value)}
        onBlur={() => onBlur('password')}
        error={errors.password}
        autoComplete="new-password"
        trailing={passwordToggle}
      />

      <TextField
        id={fieldId('confirmPassword')}
        type={passwordType}
        label="Confirmar senha"
        value={data.confirmPassword}
        onChange={(event) => onChange('confirmPassword', event.target.value)}
        onBlur={() => onBlur('confirmPassword')}
        error={errors.confirmPassword}
        isValid={Boolean(data.confirmPassword) && data.confirmPassword === data.password}
        autoComplete="new-password"
      />

      <PasswordChecklist password={data.password} className={styles.full} />
    </div>
  )
}
