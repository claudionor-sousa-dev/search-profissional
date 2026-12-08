import { Icon } from '../../../../components/Icon'
import { ImageUploader } from '../../../../components/ImageUploader'
import { IMAGE_RULES } from '../../../../config/registrationOptions'
import { getRegistrationFieldId as fieldId } from '../../../../hooks/useProviderRegistration'
import type { ImageUpload } from '../../../../interfaces/ProviderRegistrationInterface'
import styles from './PortfolioStep.module.scss'

interface PortfolioStepProps {
  profilePhoto: ImageUpload | null
  gallery: ImageUpload[]
  onProfilePhotoChange: (file: File | null) => void
  onGalleryAdd: (files: File[]) => void
  onGalleryRemove: (id: string) => void
}

export function PortfolioStep({ profilePhoto, gallery, onProfilePhotoChange, onGalleryAdd, onGalleryRemove }: PortfolioStepProps) {
  return (
    <div className={styles.step}>
      <aside className={styles.tip}>
        <span className={styles.tipIcon}>
          <Icon name="sparkles" size={20} />
        </span>
        <div>
          <p className={styles.tipTitle}>Boas fotos transmitem confiança</p>
          <p className={styles.tipText}>
            Perfis com foto e imagens de trabalhos reais recebem mais contatos. Prefira fotos nítidas, bem iluminadas e
            que mostrem o resultado do serviço.
          </p>
        </div>
      </aside>

      <ImageUploader
        id={fieldId('profilePhoto')}
        label="Foto de perfil ou logotipo (opcional)"
        hint="Uma foto do seu rosto ou o logotipo da empresa."
        mode="single"
        images={profilePhoto ? [profilePhoto] : []}
        onAdd={(files) => onProfilePhotoChange(files[0] ?? null)}
        onRemove={() => onProfilePhotoChange(null)}
        acceptedTypes={IMAGE_RULES.acceptedTypes}
        maxSizeMb={IMAGE_RULES.maxSizeMb}
      />

      <ImageUploader
        id={fieldId('gallery')}
        label="Galeria de trabalhos (opcional)"
        hint="Mostre serviços que você já realizou. Você pode selecionar várias imagens de uma vez."
        mode="multiple"
        images={gallery}
        onAdd={onGalleryAdd}
        onRemove={onGalleryRemove}
        acceptedTypes={IMAGE_RULES.acceptedTypes}
        maxSizeMb={IMAGE_RULES.maxSizeMb}
        maxFiles={IMAGE_RULES.maxGalleryImages}
      />
    </div>
  )
}
