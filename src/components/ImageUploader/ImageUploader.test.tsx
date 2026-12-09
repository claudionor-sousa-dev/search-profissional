import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { ImageUpload } from '../../interfaces/ProviderRegistrationInterface'
import { createImageFile } from '../../test/test-utils'
import { ImageUploader } from './ImageUploader'

type Props = ComponentProps<typeof ImageUploader>

function renderUploader(props: Partial<Props> = {}) {
  const onAdd = vi.fn<Props['onAdd']>()
  const onRemove = vi.fn<Props['onRemove']>()
  // applyAccept: false simula a escolha de qualquer arquivo (ex.: arrastado para a área).
  const user = userEvent.setup({ applyAccept: false })
  render(
    <ImageUploader
      id="galeria"
      label="Galeria"
      mode="multiple"
      images={[]}
      onAdd={onAdd}
      onRemove={onRemove}
      acceptedTypes={['image/jpeg', 'image/png', 'image/webp']}
      maxSizeMb={5}
      maxFiles={3}
      {...props}
    />,
  )
  return { user, onAdd, onRemove, input: () => screen.getByLabelText(props.label ?? 'Galeria') }
}

const upload = (file: File): ImageUpload => ({ id: file.name, file, previewUrl: `blob:${file.name}` })

describe('ImageUploader', () => {
  it('entrega as imagens válidas selecionadas', async () => {
    const { user, onAdd, input } = renderUploader()
    const files = [createImageFile('a.jpg'), createImageFile('b.png', { type: 'image/png' })]

    await user.upload(input(), files)

    expect(onAdd).toHaveBeenCalledWith(files)
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('ignora formatos não aceitos e arquivos grandes demais, explicando o motivo', async () => {
    const { user, onAdd, input } = renderUploader()
    const valid = createImageFile('ok.webp', { type: 'image/webp' })

    await user.upload(input(), [
      createImageFile('animacao.gif', { type: 'image/gif' }),
      createImageFile('enorme.jpg', { sizeKb: 6 * 1024 }),
      valid,
    ])

    expect(onAdd).toHaveBeenCalledWith([valid])
    expect(screen.getByRole('status')).toHaveTextContent('2 arquivo(s) ignorado(s): use JPG, PNG ou WEBP de até 5 MB.')
  })

  it('respeita o limite de fotos, contando as que já existem', async () => {
    const { user, onAdd, input } = renderUploader({ existingCount: 2 })
    const [first, second] = [createImageFile('1.jpg'), createImageFile('2.jpg')]

    await user.upload(input(), [first, second])

    expect(onAdd).toHaveBeenCalledWith([first])
    expect(screen.getByRole('status')).toHaveTextContent('Limite de 3 fotos atingido.')
  })

  it('esconde a área de envio quando o limite é atingido', () => {
    renderUploader({ images: ['1.jpg', '2.jpg', '3.jpg'].map((name) => upload(createImageFile(name))) })

    expect(screen.queryByText('Clique para escolher')).not.toBeInTheDocument()
    expect(screen.getByText('3/3')).toBeInTheDocument()
  })

  it('remove uma foto selecionada', async () => {
    const images = ['1.jpg', '2.jpg'].map((name) => upload(createImageFile(name)))
    const { user, onRemove } = renderUploader({ images })

    await user.click(screen.getByRole('button', { name: 'Remover foto 2' }))

    expect(onRemove).toHaveBeenCalledWith('2.jpg')
  })

  it('no modo de imagem única, mostra a pré-visualização com opções de trocar e remover', async () => {
    const photo = upload(createImageFile('rosto.jpg'))
    const { user, onRemove } = renderUploader({ mode: 'single', images: [photo], label: 'Foto de perfil' })

    expect(screen.getByRole('img', { name: 'Pré-visualização da foto de perfil' })).toHaveAttribute('src', photo.previewUrl)
    expect(screen.getByText('Trocar')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remover' }))
    expect(onRemove).toHaveBeenCalledWith('rosto.jpg')
  })
})
