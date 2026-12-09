import { CategorySelector } from '../../../components/CategorySelector'
import { PageHeader } from '../../../components/PageHeader'
import { SectionCard } from '../../../components/SectionCard'
import { ServicesManager } from '../../../components/ServicesManager'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useProviderPanel } from '../../../hooks/useProviderPanel'
import styles from './ProviderServices.module.scss'

export function ProviderServices() {
  useDocumentTitle('Meus serviços')
  const { account, categories, saveAccount } = useProviderPanel()
  const mainCategory = categories.find((category) => category.id === account.categoryId)

  return (
    <>
      <PageHeader
        title="Meus serviços"
        description="Escolha suas categorias e liste os serviços que você oferece. Eles aparecem no seu perfil e ajudam nas buscas."
      />
      <div className={styles.stack}>
        <SectionCard title="Categorias" description="Em quais áreas os clientes podem encontrar você.">
          <CategorySelector
            idPrefix="provider"
            categories={categories}
            categoryId={account.categoryId}
            additionalCategoryIds={account.additionalCategoryIds}
            onSave={(categoryId, additionalCategoryIds) =>
              saveAccount({ categoryId, additionalCategoryIds }, 'Categorias atualizadas.')
            }
          />
        </SectionCard>
        <SectionCard title="Serviços oferecidos" description="Adicione, edite ou remova serviços. Uma boa descrição ajuda o cliente a decidir.">
          <ServicesManager
            idPrefix="provider"
            services={account.services}
            suggestions={mainCategory?.suggestedServices ?? []}
            onSave={(services) => saveAccount({ services }, 'Serviços atualizados.')}
          />
        </SectionCard>
      </div>
    </>
  )
}
