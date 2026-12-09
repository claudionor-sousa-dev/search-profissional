import type { ReactNode } from 'react'
import { Checkbox } from '../../../../components/Checkbox'
import { Icon } from '../../../../components/Icon'
import {
  BRAZILIAN_STATES,
  COVERAGE_OPTIONS,
  EXPERIENCE_OPTIONS,
  REGISTRATION_STEPS,
} from '../../../../config/registrationOptions'
import { getRegistrationFieldId as fieldId } from '../../../../hooks/useProviderRegistration'
import type { Category } from '../../../../interfaces/CategoryInterface'
import type { ProviderRegistrationData, RegistrationErrors } from '../../../../interfaces/ProviderRegistrationInterface'
import { formatProviderType } from '../../../../utils/format'
import { getEffectiveWhatsapp } from '../../../../utils/registrationValidation'
import styles from './ReviewStep.module.scss'

interface ReviewStepProps {
  data: ProviderRegistrationData
  categories: Category[]
  errors: RegistrationErrors
  onAcceptTermsChange: (accepted: boolean) => void
  onEditStep: (step: number) => void
}

const NOT_INFORMED = 'Não informado'

function labelOf(options: { value: string; label: string }[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? NOT_INFORMED
}

function ReviewSection({ step, onEdit, children }: { step: number; onEdit: (step: number) => void; children: ReactNode }) {
  const title = REGISTRATION_STEPS[step].title
  return (
    <section className={styles.section} aria-label={title}>
      <header className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>{title}</h3>
        <button type="button" className={styles.edit} onClick={() => onEdit(step)}>
          <Icon name="pencil" size={16} />
          Editar
          <span className="visually-hidden"> {title.toLowerCase()}</span>
        </button>
      </header>
      <dl className={styles.list}>{children}</dl>
    </section>
  )
}

function Item({ label, children, full }: { label: string; children: ReactNode; full?: boolean }) {
  return (
    <div className={[styles.item, full && styles.full].filter(Boolean).join(' ')}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

export function ReviewStep({ data, categories, errors, onAcceptTermsChange, onEditStep }: ReviewStepProps) {
  const category = categories.find((item) => item.id === data.categoryId)
  const coverage = COVERAGE_OPTIONS.find((option) => option.value === data.coverage)
  const isCompany = data.providerType === 'empresa'

  return (
    <div className={styles.review}>
      <ReviewSection step={0} onEdit={onEditStep}>
        <Item label={isCompany ? 'Empresa' : 'Nome'}>{data.name}</Item>
        <Item label="Tipo de cadastro">{formatProviderType(data.providerType)}</Item>
        <Item label={isCompany ? 'CNPJ' : 'CPF'}>{data.document}</Item>
        <Item label="E-mail">{data.email}</Item>
        <Item label="Telefone">{data.phone}</Item>
        <Item label="WhatsApp">{getEffectiveWhatsapp(data)}</Item>
      </ReviewSection>

      <ReviewSection step={1} onEdit={onEditStep}>
        <Item label="Nome comercial">{data.businessName || NOT_INFORMED}</Item>
        <Item label="Categoria principal">{category?.name ?? NOT_INFORMED}</Item>
        <Item label="Tempo de experiência">{data.experience ? labelOf(EXPERIENCE_OPTIONS, data.experience) : NOT_INFORMED}</Item>
        <Item label="Serviços oferecidos" full>
          <ul className={styles.tags}>
            {data.services.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
        </Item>
        <Item label="Descrição" full>
          <span className={styles.description}>{data.description}</span>
        </Item>
      </ReviewSection>

      <ReviewSection step={2} onEdit={onEditStep}>
        <Item label="CEP">{data.cep}</Item>
        <Item label="Cidade">
          {data.city} - {labelOf(BRAZILIAN_STATES, data.state)}
        </Item>
        <Item label="Bairro">{data.neighborhood || NOT_INFORMED}</Item>
        <Item label="Atendimento">{coverage?.label ?? NOT_INFORMED}</Item>
        <Item label="Região de atendimento" full>
          {data.serviceRegion || NOT_INFORMED}
        </Item>
      </ReviewSection>

      <ReviewSection step={3} onEdit={onEditStep}>
        <Item label="Foto de perfil">
          {data.profilePhoto ? (
            <img src={data.profilePhoto.previewUrl} alt="Foto de perfil escolhida" className={styles.avatar} />
          ) : (
            NOT_INFORMED
          )}
        </Item>
        <Item label="Galeria" full>
          {data.gallery.length > 0 ? (
            <ul className={styles.thumbs}>
              {data.gallery.map((image, index) => (
                <li key={image.id}>
                  <img src={image.previewUrl} alt={`Foto ${index + 1} da galeria`} />
                </li>
              ))}
            </ul>
          ) : (
            'Nenhuma foto adicionada. Você poderá incluir fotos depois.'
          )}
        </Item>
      </ReviewSection>

      <Checkbox
        id={fieldId('acceptedTerms')}
        checked={data.acceptedTerms}
        onChange={onAcceptTermsChange}
        error={errors.acceptedTerms}
        className={styles.terms}
      >
        Li e aceito os <strong>Termos de uso</strong> e a <strong>Política de privacidade</strong> da plataforma.
      </Checkbox>
    </div>
  )
}
