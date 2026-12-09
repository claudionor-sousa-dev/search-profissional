import { useState } from 'react'
import { Button } from '../../../components/Button'
import { ConfirmDialog } from '../../../components/ConfirmDialog'
import { DataTable, type DataTableColumn } from '../../../components/DataTable'
import { Icon } from '../../../components/Icon'
import { LoadingState } from '../../../components/LoadingState'
import { PageHeader } from '../../../components/PageHeader'
import { StatusBadge } from '../../../components/StatusBadge'
import { StatusMessage } from '../../../components/StatusMessage'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { useRemoteData } from '../../../hooks/useRemoteData'
import { showToast } from '../../../hooks/useToast'
import type { CategoryInput, CategoryWithUsage } from '../../../interfaces/CategoryInterface'
import { createCategory, listCategoriesWithUsage, setCategoryActive, updateCategory } from '../../../services/categoryService'
import { getErrorMessage } from '../../../services/errors'
import { pluralize } from '../../../utils/text'
import { CategoryFormDialog } from './components/CategoryFormDialog'
import styles from './AdminCategories.module.scss'

/** Formulário aberto: 'new' para criar, uma categoria para editar ou null. */
type FormState = CategoryWithUsage | 'new' | null

export function AdminCategories() {
  useDocumentTitle('Categorias')
  const { state, data, reload } = useRemoteData(listCategoriesWithUsage)
  const [form, setForm] = useState<FormState>(null)
  const [deactivating, setDeactivating] = useState<CategoryWithUsage | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(input: CategoryInput) {
    try {
      if (form === 'new') {
        const created = await createCategory(input)
        showToast(`Categoria “${created.name}” criada.`)
      } else if (form) {
        await updateCategory(form.id, input)
        showToast('Categoria atualizada.')
      }
      reload()
      return true
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
      return false
    }
  }

  async function toggleActive(category: CategoryWithUsage, active: boolean) {
    setBusy(true)
    try {
      await setCategoryActive(category.id, active)
      showToast(active ? `“${category.name}” foi ativada.` : `“${category.name}” foi desativada.`)
      setDeactivating(null)
      reload()
    } catch (error) {
      showToast(getErrorMessage(error), 'error')
    } finally {
      setBusy(false)
    }
  }

  const columns: DataTableColumn<CategoryWithUsage>[] = [
    {
      key: 'name',
      header: 'Categoria',
      primary: true,
      render: (category) => (
        <div className={styles.category}>
          <span className={styles.icon}>
            <Icon name={category.icon} size={20} />
          </span>
          <div>
            <p className={styles.name}>{category.name}</p>
            {category.description && <p className={styles.description}>{category.description}</p>}
          </div>
        </div>
      ),
    },
    { key: 'providers', header: 'Prestadores', render: (category) => category.providerCount },
    {
      key: 'suggestions',
      header: 'Sugestões',
      render: (category) => pluralize(category.suggestedServices.length, 'serviço', 'serviços'),
    },
    {
      key: 'status',
      header: 'Situação',
      render: (category) => (
        <StatusBadge tone={category.active ? 'success' : 'neutral'} dot>
          {category.active ? 'Ativa' : 'Inativa'}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'end',
      render: (category) => (
        <div className={styles.actions}>
          <Button variant="ghost" size="sm" icon="pencil" onClick={() => setForm(category)}>
            Editar
            <span className="visually-hidden"> {category.name}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon="power"
            onClick={() => (category.active ? setDeactivating(category) : void toggleActive(category, true))}
            disabled={busy}
          >
            {category.active ? 'Desativar' : 'Ativar'}
            <span className="visually-hidden"> {category.name}</span>
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Categorias"
        description="Organize as áreas de serviço da plataforma. Categorias inativas somem do site e de novos cadastros."
        actions={
          <Button icon="plus" onClick={() => setForm('new')}>
            Nova categoria
          </Button>
        }
      />

      {state.status === 'loading' && <LoadingState label="Carregando categorias…" />}
      {state.status === 'error' && (
        <StatusMessage
          tone="error"
          icon="alert"
          title="Não foi possível carregar as categorias"
          description={getErrorMessage(state.error)}
          action={<Button variant="secondary" onClick={reload}>Tentar novamente</Button>}
        />
      )}
      {data && (
        <DataTable
          caption="Categorias da plataforma"
          columns={columns}
          rows={data}
          getRowKey={(category) => category.id}
          empty={<StatusMessage icon="tag" title="Nenhuma categoria cadastrada" description="Crie a primeira categoria da plataforma." />}
        />
      )}

      <CategoryFormDialog
        open={form !== null}
        category={form === 'new' ? null : form}
        onClose={() => setForm(null)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deactivating !== null}
        title="Desativar categoria?"
        description={
          <>
            <strong>{deactivating?.name}</strong> deixará de aparecer na página inicial, nos filtros de busca e em novos
            cadastros.
            {deactivating && deactivating.providerCount > 0 && (
              <>
                {' '}
                {deactivating.providerCount === 1
                  ? 'O prestador vinculado continua visível.'
                  : `Os ${deactivating.providerCount} prestadores vinculados continuam visíveis.`}
              </>
            )}
          </>
        }
        confirmLabel="Desativar"
        tone="danger"
        busy={busy}
        onConfirm={() => deactivating && void toggleActive(deactivating, false)}
        onCancel={() => setDeactivating(null)}
      />
    </>
  )
}
