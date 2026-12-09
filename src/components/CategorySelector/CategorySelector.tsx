import { useState } from 'react'
import type { Category } from '../../interfaces/CategoryInterface'
import { Button } from '../Button'
import { SelectField } from '../SelectField'
import { TagSelector } from '../TagSelector'
import styles from './CategorySelector.module.scss'

interface CategorySelectorProps {
  idPrefix: string
  /** Todas as categorias (as inativas só aparecem se já estiverem selecionadas). */
  categories: Category[]
  categoryId: string
  additionalCategoryIds: string[]
  /** Deve tratar os próprios erros e resolver `true` quando salvar. */
  onSave: (categoryId: string, additionalCategoryIds: string[]) => Promise<boolean>
}

const MAX_ADDITIONAL = 3

/** Escolha da categoria principal e de categorias adicionais do prestador. */
export function CategorySelector({ idPrefix, categories, categoryId, additionalCategoryIds, onSave }: CategorySelectorProps) {
  const [mainId, setMainId] = useState(categoryId)
  const [extraIds, setExtraIds] = useState(additionalCategoryIds)
  const [saved, setSaved] = useState({ mainId: categoryId, extraIds: additionalCategoryIds })
  const [saving, setSaving] = useState(false)

  const isAvailable = (category: Category) => category.active || category.id === mainId || extraIds.includes(category.id)
  const mainOptions = categories
    .filter(isAvailable)
    .map((category) => ({ value: category.id, label: category.active ? category.name : `${category.name} (inativa)` }))
  const extraCandidates = categories.filter((category) => category.id !== mainId && isAvailable(category))
  const nameOf = (id: string) => categories.find((category) => category.id === id)?.name ?? id
  const idOf = (name: string) => categories.find((category) => category.name === name)?.id

  const isDirty = mainId !== saved.mainId || extraIds.join() !== saved.extraIds.join()

  async function handleSave() {
    setSaving(true)
    const ok = await onSave(mainId, extraIds)
    setSaving(false)
    if (ok) setSaved({ mainId, extraIds })
  }

  return (
    <div className={styles.selector}>
      <SelectField
        id={`${idPrefix}-main-category`}
        label="Categoria principal"
        options={mainOptions}
        value={mainId}
        onChange={(event) => {
          setMainId(event.target.value)
          setExtraIds((current) => current.filter((id) => id !== event.target.value))
        }}
        hint="Define onde seu perfil aparece primeiro nas buscas."
      />
      <TagSelector
        id={`${idPrefix}-extra-categories`}
        legend="Categorias adicionais"
        suggestions={extraCandidates.map((category) => category.name)}
        selected={extraIds.map(nameOf)}
        onChange={(names) => setExtraIds(names.map(idOf).filter((id): id is string => id !== undefined))}
        max={MAX_ADDITIONAL}
        allowCustom={false}
        hint={`Opcional. Escolha até ${MAX_ADDITIONAL} outras áreas em que você também atua.`}
      />
      <div className={styles.actions}>
        <Button onClick={handleSave} icon="check" disabled={!isDirty || saving} aria-busy={saving}>
          {saving ? 'Salvando…' : 'Salvar categorias'}
        </Button>
      </div>
    </div>
  )
}
