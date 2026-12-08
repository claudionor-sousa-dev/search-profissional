import { RadioCardGroup } from '../../../../components/RadioCardGroup'
import { SelectField } from '../../../../components/SelectField'
import { TagSelector } from '../../../../components/TagSelector'
import { TextAreaField } from '../../../../components/TextAreaField'
import { TextField } from '../../../../components/TextField'
import {
  DESCRIPTION_LIMITS,
  EXPERIENCE_OPTIONS,
  MAX_SERVICES,
  REGISTRATION_CATEGORIES,
} from '../../../../config/registrationOptions'
import { getRegistrationFieldId as fieldId } from '../../../../hooks/useProviderRegistration'
import type { RegistrationStepProps } from '../../../../interfaces/ProviderRegistrationInterface'
import styles from './ProfessionalStep.module.scss'

const CATEGORY_OPTIONS = REGISTRATION_CATEGORIES.map((category) => ({
  value: category.id,
  label: category.name,
  icon: category.icon,
}))

export function ProfessionalStep({ data, errors, onChange, onBlur }: RegistrationStepProps) {
  const category = REGISTRATION_CATEGORIES.find((item) => item.id === data.categoryId)
  const suggestions = category?.suggestedServices ?? []

  return (
    <div className={styles.grid}>
      <TextField
        id={fieldId('businessName')}
        label="Nome comercial"
        optional
        value={data.businessName}
        onChange={(event) => onChange('businessName', event.target.value)}
        hint="Como os clientes conhecem você. Ex.: “Zé Elétrica”."
        maxLength={80}
        className={styles.full}
      />

      <RadioCardGroup
        id={fieldId('categoryId')}
        name="categoryId"
        legend="Categoria principal"
        options={CATEGORY_OPTIONS}
        value={data.categoryId}
        onChange={(value) => {
          onChange('categoryId', value)
          onBlur('categoryId')
        }}
        error={errors.categoryId}
        variant="compact"
        columns={5}
        className={styles.full}
      />

      <TagSelector
        id={fieldId('services')}
        legend="Serviços oferecidos"
        suggestions={suggestions}
        selected={data.services}
        onChange={(services) => {
          onChange('services', services)
          onBlur('services')
        }}
        max={MAX_SERVICES}
        error={errors.services}
        hint={
          category
            ? 'Selecione as sugestões que se aplicam e adicione outros serviços se precisar.'
            : 'Escolha a categoria acima para ver sugestões, ou adicione seus serviços.'
        }
        customPlaceholder="Outro serviço (ex.: Instalação de ventilador)"
        customLabel="Adicionar outro serviço"
        className={styles.full}
      />

      <TextAreaField
        id={fieldId('description')}
        label="Descrição profissional"
        value={data.description}
        onChange={(event) => onChange('description', event.target.value)}
        onBlur={() => onBlur('description')}
        error={errors.description}
        hint="Conte sua experiência, diferenciais e como trabalha. Isso aparece no seu perfil."
        placeholder="Ex.: Sou eletricista há 10 anos, atendo residências e comércios com pontualidade e garantia no serviço..."
        maxLength={DESCRIPTION_LIMITS.max}
        showCounter
        className={styles.full}
      />

      <SelectField
        id={fieldId('experience')}
        label="Tempo de experiência"
        optional
        value={data.experience}
        onChange={(event) => onChange('experience', event.target.value)}
        options={EXPERIENCE_OPTIONS}
        placeholder="Selecione"
      />
    </div>
  )
}
