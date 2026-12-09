import type { Category, CategoryInput, CategoryWithUsage } from '../interfaces/CategoryInterface'
import { normalizeText, slugify } from '../utils/text'
import { ServiceError } from './errors'
import { requireUser } from './mocks/authorization'
import { readDatabase, writeDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'

const byName = (a: Category, b: Category) => a.name.localeCompare(b.name, 'pt-BR')

/** Categorias ativas (site público e novos cadastros). */
export function getActiveCategories(): Promise<Category[]> {
  return simulateRequest(() => readDatabase().categories.filter((category) => category.active))
}

/** Todas as categorias, inclusive inativas (formulários dos painéis). */
export function getAllCategories(): Promise<Category[]> {
  return simulateRequest(() => {
    requireUser()
    return [...readDatabase().categories].sort(byName)
  })
}

export function listCategoriesWithUsage(): Promise<CategoryWithUsage[]> {
  return simulateRequest(() => {
    requireUser('categories:manage')
    const { categories, providers } = readDatabase()
    return categories
      .map((category) => ({
        ...category,
        providerCount: providers.filter(
          (provider) => provider.categoryId === category.id || provider.additionalCategoryIds.includes(category.id),
        ).length,
      }))
      .sort(byName)
  })
}

function validateInput(input: CategoryInput, categories: readonly Category[], exceptId?: string): CategoryInput {
  const name = input.name.trim().replace(/\s+/g, ' ')
  if (name.length < 3) throw new ServiceError('Informe um nome com pelo menos 3 caracteres.')
  const duplicated = categories.some(
    (category) => category.id !== exceptId && normalizeText(category.name) === normalizeText(name),
  )
  if (duplicated) throw new ServiceError('Já existe uma categoria com este nome.')
  return {
    name,
    description: input.description.trim(),
    icon: input.icon,
    suggestedServices: input.suggestedServices.map((service) => service.trim()).filter(Boolean),
  }
}

function uniqueSlug(name: string, categories: readonly Category[]): string {
  const base = slugify(name) || 'categoria'
  let slug = base
  for (let index = 2; categories.some((category) => category.slug === slug); index++) slug = `${base}-${index}`
  return slug
}

export function createCategory(input: CategoryInput): Promise<Category> {
  return simulateRequest(() => {
    requireUser('categories:manage')
    return writeDatabase((db) => {
      const data = validateInput(input, db.categories)
      const slug = uniqueSlug(data.name, db.categories)
      const category: Category = { id: `cat-${slug}`, slug, active: true, ...data }
      db.categories.push(category)
      return category
    })
  }, 450)
}

export function updateCategory(id: string, input: CategoryInput): Promise<Category> {
  return simulateRequest(() => {
    requireUser('categories:manage')
    return writeDatabase((db) => {
      const category = db.categories.find((item) => item.id === id)
      if (!category) throw new ServiceError('Categoria não encontrada.')
      // O slug não muda, para não quebrar links já compartilhados.
      Object.assign(category, validateInput(input, db.categories, id))
      return category
    })
  }, 450)
}

export function setCategoryActive(id: string, active: boolean): Promise<Category> {
  return simulateRequest(() => {
    requireUser('categories:manage')
    return writeDatabase((db) => {
      const category = db.categories.find((item) => item.id === id)
      if (!category) throw new ServiceError('Categoria não encontrada.')
      category.active = active
      return category
    })
  })
}
