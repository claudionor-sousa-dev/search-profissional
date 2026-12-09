import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { resizeImageToDataUrl } from '../../utils/image'
import { createImageFile } from '../../test/test-utils'
import { ProfilePhotoEditor } from './ProfilePhotoEditor'

// O jsdom não tem canvas: o redimensionamento é simulado.
vi.mock('../../utils/image', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../utils/image')>()),
  resizeImageToDataUrl: vi.fn(),
}))

const RESIZED = 'data:image/jpeg;base64,FOTO'

function setup(props: Partial<Parameters<typeof ProfilePhotoEditor>[0]> = {}) {
  const onChange = vi.fn<(photoUrl: string | null) => Promise<boolean>>().mockResolvedValue(true)
  const user = userEvent.setup({ applyAccept: false, delay: null })
  render(<ProfilePhotoEditor id="foto" name="Carlos Mendes" type="autonomo" photoUrl={null} onChange={onChange} {...props} />)
  return { user, onChange, input: () => screen.getByLabelText(/Enviar imagem|Trocar imagem/) }
}

describe('ProfilePhotoEditor', () => {
  it('redimensiona e envia a imagem escolhida', async () => {
    vi.mocked(resizeImageToDataUrl).mockResolvedValue(RESIZED)
    const { user, onChange, input } = setup()

    expect(screen.getByText('Foto de perfil')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Remover' })).not.toBeInTheDocument()

    await user.upload(input(), createImageFile('perfil.png', { type: 'image/png' }))

    await waitFor(() => expect(onChange).toHaveBeenCalledWith(RESIZED))
  })

  it('recusa formatos não aceitos e arquivos acima do limite', async () => {
    const { user, onChange, input } = setup()

    await user.upload(input(), createImageFile('animacao.gif', { type: 'image/gif' }))
    expect(screen.getByRole('status')).toHaveTextContent('Use uma imagem JPG, PNG ou WEBP de até 5 MB.')

    await user.upload(input(), createImageFile('grande.jpg', { sizeKb: 6 * 1024 }))
    expect(screen.getByRole('status')).toHaveTextContent('Use uma imagem JPG, PNG ou WEBP de até 5 MB.')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('avisa quando a imagem não pode ser processada', async () => {
    vi.mocked(resizeImageToDataUrl).mockRejectedValue(new Error('imagem corrompida'))
    const { user, onChange, input } = setup()

    await user.upload(input(), createImageFile())

    expect(await screen.findByText('Não foi possível processar esta imagem. Tente outra.')).toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('permite trocar ou remover o logotipo de uma empresa', async () => {
    const { user, onChange } = setup({ type: 'empresa', name: 'Hidro Rápido', photoUrl: RESIZED })

    expect(screen.getByText('Logotipo da empresa')).toBeInTheDocument()
    expect(screen.getByLabelText('Trocar imagem')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remover' }))
    expect(onChange).toHaveBeenCalledWith(null)
  })
})
