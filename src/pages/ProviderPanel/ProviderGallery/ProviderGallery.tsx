import { GalleryManager } from '../../../components/GalleryManager'
import { Icon } from '../../../components/Icon'
import { PageHeader } from '../../../components/PageHeader'
import { SectionCard } from '../../../components/SectionCard'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useProviderPanel } from '../../../hooks/useProviderPanel'
import styles from './ProviderGallery.module.scss'

export function ProviderGallery() {
  useDocumentTitle('Galeria de fotos')
  const { account, categories, saveAccount } = useProviderPanel()
  const icon = categories.find((category) => category.id === account.categoryId)?.icon ?? 'image'

  return (
    <>
      <PageHeader
        title="Galeria de fotos"
        description="Mostre o resultado do seu trabalho. As fotos aparecem na galeria do seu perfil público."
      />
      <aside className={styles.tip}>
        <Icon name="sparkles" size={20} />
        <p>
          <strong>Dica:</strong> prefira fotos nítidas, bem iluminadas e que mostrem o serviço concluído. Use a legenda
          para explicar o que foi feito.
        </p>
      </aside>
      <SectionCard>
        <GalleryManager
          idPrefix="provider"
          items={account.gallery}
          placeholderIcon={icon}
          onSave={(gallery) => saveAccount({ gallery }, 'Galeria atualizada.')}
        />
      </SectionCard>
    </>
  )
}
