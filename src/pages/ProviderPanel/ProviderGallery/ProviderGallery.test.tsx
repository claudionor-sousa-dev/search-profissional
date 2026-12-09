import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { readDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { createImageFile, renderApp, signIn } from '../../../test/test-utils'

// O redimensionamento usa canvas e createImageBitmap, que o jsdom não implementa.
vi.mock('../../../utils/image', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../utils/image')>()),
  resizeImageToDataUrl: async (file: File) => `data:image/jpeg;base64,${file.name}`,
}))

const savedGallery = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)?.gallery ?? []

async function openGallery() {
  await signIn('provider')
  const { user } = renderApp('/painel/galeria')
  await screen.findByRole('heading', { name: 'Galeria de fotos', level: 1 })
  return user
}

describe('Painel do prestador: gerenciamento das fotos', () => {
  it('lista as fotos publicadas', async () => {
    await openGallery()
    const photos = screen.getByRole('list', { name: 'Fotos da galeria' })

    expect(within(photos).getAllByRole('listitem')).toHaveLength(savedGallery().length)
    for (const item of savedGallery()) expect(within(photos).getByText(item.title)).toBeInTheDocument()
  })

  it('adiciona novas fotos à galeria', async () => {
    const user = await openGallery()
    const before = savedGallery().length

    await user.upload(screen.getByLabelText('Adicionar fotos'), [createImageFile('quadro.jpg'), createImageFile('tomada.jpg')])

    expect(await screen.findByText('Galeria atualizada.')).toBeInTheDocument()
    expect(savedGallery()).toHaveLength(before + 2)
    expect(savedGallery().at(-1)).toMatchObject({ title: `Trabalho ${before + 2}`, imageUrl: 'data:image/jpeg;base64,tomada.jpg' })
    expect(screen.getByRole('img', { name: `Trabalho ${before + 2}` })).toBeInTheDocument()
  })

  it('edita a legenda de uma foto', async () => {
    const user = await openGallery()
    const [first] = savedGallery()

    await user.click(screen.getByRole('button', { name: `Editar legenda de ${first.title}` }))
    const dialog = screen.getByRole('dialog', { name: 'Editar legenda' })
    const caption = within(dialog).getByLabelText('Legenda')
    await user.clear(caption)
    await user.type(caption, 'Quadro de distribuição novo')
    await user.click(within(dialog).getByRole('button', { name: 'Salvar' }))

    expect(await screen.findByText('Quadro de distribuição novo')).toBeInTheDocument()
    expect(savedGallery()[0]).toMatchObject({ id: first.id, title: 'Quadro de distribuição novo' })
  })

  it('remove uma foto após confirmação', async () => {
    const user = await openGallery()
    const [first] = savedGallery()
    const before = savedGallery().length

    await user.click(screen.getByRole('button', { name: `Remover ${first.title}` }))
    await user.click(within(screen.getByRole('dialog', { name: 'Remover foto?' })).getByRole('button', { name: 'Remover foto' }))

    expect(await screen.findByText('Galeria atualizada.')).toBeInTheDocument()
    expect(savedGallery()).toHaveLength(before - 1)
    expect(savedGallery().some((item) => item.id === first.id)).toBe(false)
  })
})
