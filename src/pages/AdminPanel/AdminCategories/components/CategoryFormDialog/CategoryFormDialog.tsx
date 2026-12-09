import { useState, type FormEvent } from 'react'
import { Button } from '../../../../../components/Button'
import { Dialog } from '../../../../../components/Dialog'
import { RadioCardGroup } from '../../../../../components/RadioCardGroup'
import { TagSelector } from '../../../../../components/TagSelector'
import { TextField } from '../../../../../components/TextField'
import type { IconName } from '../../../../../components/Icon'
import { CATEGORY_ICON_OPTIONS } from '../../../../../config/categoryIcons'
import type { Category, CategoryInput } from '../../../../../interfaces/CategoryInterface'
import styles from './CategoryFormDialog.module.scss'

interface CategoryFormDialogProps {
  open: boolean
  /** Categoria em edição; nulo para criar uma nova. */
  category: Category | null
  onClose: () => void
  /** Deve tratar os próprios erros e resolver `true` quando salvar. */
  onSubmit: (input: CategoryInput) => Promise<boolean>
}

const EMPTY: CategoryInput = { name: '', description: '', icon: 'briefcase', suggestedServices: [] }

function CategoryForm({ category, onClose, onSubmit }: Omit<CategoryFormDialogProps, 'open'>) {
  const [values, setValues] = useState<CategoryInput>(() =>
    category
      ? { name: category.name, description: category.description, icon: category.icon, suggestedServices: category.suggestedServices }
      : EMPTY,
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (values.name.trim().length < 3) {
      setError('Informe um nome com pelo menos 3 caracteres.')
      document.getElementById('category-name')?.focus()
      return
    }
    setError('')
    setSaving(true)
    const ok = await onSubmit(values)
    setSaving(false)
    if (ok) onClose()
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <TextField
        id="category-name"
        label="Nome"
        value={values.name}
        onChange={(event) => setValues({ ...values, name: event.target.value })}
        error={error}
        maxLength={50}
        placeholder="Ex.: Marcenaria"
      />
      <TextField
        id="category-description"
        label="Descrição"
        optional
        value={values.description}
        onChange={(event) => setValues({ ...values, description: event.target.value })}
        maxLength={90}
        hint="Aparece na página inicial, abaixo do nome."
      />
      <RadioCardGroup<IconName>
        id="category-icon"
        name="category-icon"
        legend="Ícone"
        options={CATEGORY_ICON_OPTIONS.map((option) => ({ ...option, icon: option.value }))}
        value={values.icon}
        onChange={(icon) => setValues({ ...values, icon })}
        variant="compact"
        columns={5}
      />
      <TagSelector
        id="category-suggestions"
        legend="Serviços sugeridos"
        suggestions={[]}
        selected={values.suggestedServices}
        onChange={(suggestedServices) => setValues({ ...values, suggestedServices })}
        max={12}
        hint="Opcional. Sugestões exibidas aos prestadores desta categoria."
        customPlaceholder="Digite um serviço e pressione Enter"
        customLabel="Adicionar serviço sugerido"
      />
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" icon="check" disabled={saving} aria-busy={saving}>
          {saving ? 'Salvando…' : category ? 'Salvar alterações' : 'Criar categoria'}
        </Button>
      </div>
    </form>
  )
}

/** Janela para criar ou editar uma categoria. */
export function CategoryFormDialog({ open, category, onClose, onSubmit }: CategoryFormDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={category ? 'Editar categoria' : 'Nova categoria'}>
      {/* A chave recria o formulário a cada abertura, com os valores corretos. */}
      <CategoryForm key={category?.id ?? 'new'} category={category} onClose={onClose} onSubmit={onSubmit} />
    </Dialog>
  )
}
