import { RadioCardGroup } from '../../../../components/RadioCardGroup'
import { SelectField } from '../../../../components/SelectField'
import { Skeleton } from '../../../../components/Skeleton'
import { TagSelector } from '../../../../components/TagSelector'
import { TextAreaField } from '../../../../components/TextAreaField'
import { TextField } from '../../../../components/TextField'
import { DESCRIPTION_LIMITS, EXPERIENCE_OPTIONS, MAX_SERVICES } from '../../../../config/registrationOptions'
import { getRegistrationFieldId as fieldId } from '../../../../hooks/useProviderRegistration'
import type { Category } from '../../../../interfaces/CategoryInterface'
import type { RegistrationStepProps } from '../../../../interfaces/ProviderRegistrationInterface'
import styles from './ProfessionalStep.module.scss'

interface ProfessionalStepProps extends RegistrationStepProps {
  /** Categorias ativas da plataforma (gerenciadas pelo administrador). */
  categories: Category[]
  categoriesLoading: boolean
}

export function ProfessionalStep({ data, errors, onChange, onBlur, categories, categoriesLoading }: ProfessionalStepProps) {
  const category = categories.find((item) => item.id === data.categoryId)
  const suggestions = category?.suggestedServices ?? []
  const categoryOptions = categories.map((item) => ({ value: item.id, label: item.name, icon: item.icon }))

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

      {categoriesLoading ? (
        <div className={styles.full} aria-busy="true" aria-label="Carregando categorias">
          <Skeleton height={20} width={180} />
          <Skeleton height={72} radius={12} className={styles.categorySkeleton} />
        </div>
      ) : (
        <RadioCardGroup
          id={fieldId('categoryId')}
          name="categoryId"
          legend="Categoria principal"
          options={categoryOptions}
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
      )}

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
