import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getActiveCategories } from '../../../services/categoryService'
import { readDatabase } from '../../../services/mocks/database'
import { getRow, renderApp, signIn } from '../../../test/test-utils'

const categoryByName = (name: string) => readDatabase().categories.find((category) => category.name === name)

async function openCategories() {
  await signIn('admin')
  const { user } = renderApp('/admin/categorias')
  await screen.findByRole('table', { name: 'Categorias da plataforma' })
  return user
}

describe('Painel administrativo: categorias', () => {
  it('lista as categorias com a quantidade de prestadores', async () => {
    await openCategories()

    const row = getRow('Eletricista')
    expect(within(row).getByText('Ativa')).toBeInTheDocument()
    expect(within(row).getByRole('cell', { name: '2' })).toBeInTheDocument()
  })

  it('cria uma categoria com serviços sugeridos, que passa a aparecer no site', async () => {
    const user = await openCategories()

    await user.click(screen.getByRole('button', { name: 'Nova categoria' }))
    const dialog = screen.getByRole('dialog', { name: 'Nova categoria' })
    await user.type(within(dialog).getByLabelText('Nome'), 'Marcenaria')
    await user.type(within(dialog).getByLabelText(/Descrição/), 'Móveis planejados e reparos')
    await user.type(within(dialog).getByLabelText('Adicionar serviço sugerido'), 'Móveis sob medida{Enter}')
    await user.click(within(dialog).getByRole('button', { name: 'Criar categoria' }))

    expect(await screen.findByText('Categoria “Marcenaria” criada.')).toBeInTheDocument()
    expect(await screen.findByText('Móveis planejados e reparos')).toBeInTheDocument()
    expect(categoryByName('Marcenaria')).toMatchObject({ slug: 'marcenaria', active: true, suggestedServices: ['Móveis sob medida'] })
    expect((await getActiveCategories()).some((category) => category.name === 'Marcenaria')).toBe(true)
  })

  it('valida o nome e recusa categorias repetidas', async () => {
    const user = await openCategories()

    await user.click(screen.getByRole('button', { name: 'Nova categoria' }))
    const dialog = screen.getByRole('dialog', { name: 'Nova categoria' })
    await user.type(within(dialog).getByLabelText('Nome'), 'ab')
    await user.click(within(dialog).getByRole('button', { name: 'Criar categoria' }))
    expect(within(dialog).getByText('Informe um nome com pelo menos 3 caracteres.')).toBeInTheDocument()

    await user.clear(within(dialog).getByLabelText('Nome'))
    await user.type(within(dialog).getByLabelText('Nome'), 'eletricista')
    await user.click(within(dialog).getByRole('button', { name: 'Criar categoria' }))
    expect(await screen.findByText('Já existe uma categoria com este nome.')).toBeInTheDocument()
    expect(readDatabase().categories.filter((category) => category.slug.startsWith('eletricista'))).toHaveLength(1)
  })

  it('edita uma categoria', async () => {
    const user = await openCategories()

    await user.click(within(getRow('Jardineiro')).getByRole('button', { name: /^Editar/ }))
    const dialog = screen.getByRole('dialog', { name: 'Editar categoria' })
    expect(within(dialog).getByLabelText('Nome')).toHaveValue('Jardineiro')
    await user.clear(within(dialog).getByLabelText('Nome'))
    await user.type(within(dialog).getByLabelText('Nome'), 'Jardinagem')
    await user.click(within(dialog).getByRole('button', { name: 'Salvar alterações' }))

    expect(await screen.findByText('Categoria atualizada.')).toBeInTheDocument()
    expect(categoryByName('Jardinagem')).toBeDefined()
  })

  it('desativa após confirmação (some do site) e reativa', async () => {
    const user = await openCategories()

    await user.click(within(getRow('Jardineiro')).getByRole('button', { name: /^Desativar/ }))
    const dialog = screen.getByRole('dialog', { name: 'Desativar categoria?' })
    expect(dialog).toHaveTextContent('Os 2 prestadores vinculados continuam visíveis.')
    await user.click(within(dialog).getByRole('button', { name: 'Desativar' }))

    expect(await screen.findByText('“Jardineiro” foi desativada.')).toBeInTheDocument()
    expect(await within(getRow('Jardineiro')).findByText('Inativa')).toBeInTheDocument()
    expect((await getActiveCategories()).some((category) => category.name === 'Jardineiro')).toBe(false)

    await user.click(within(getRow('Jardineiro')).getByRole('button', { name: /^Ativar/ }))
    expect(await screen.findByText('“Jardineiro” foi ativada.')).toBeInTheDocument()
    expect(categoryByName('Jardineiro')?.active).toBe(true)
  })
})
