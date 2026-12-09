import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { ServiceOffering } from '../../interfaces/ServiceInterface'
import { ServicesManager } from './ServicesManager'

type Props = ComponentProps<typeof ServicesManager>

function renderManager({ services = [], suggestions = [], saved = true }: { services?: ServiceOffering[]; suggestions?: string[]; saved?: boolean } = {}) {
  const onSave = vi.fn<Props['onSave']>().mockResolvedValue(saved)
  const user = userEvent.setup()
  render(<ServicesManager idPrefix="teste" services={services} suggestions={suggestions} onSave={onSave} />)
  return { user, onSave }
}

const service = (name: string): ServiceOffering => ({ name, description: '' })

describe('ServicesManager', () => {
  it('mostra o estado vazio quando não há serviços', () => {
    renderManager()

    expect(screen.getByText('Nenhum serviço cadastrado')).toBeInTheDocument()
    expect(screen.getByText('0/20 serviços')).toBeInTheDocument()
  })

  it('não permite remover o último serviço', () => {
    renderManager({ services: [service('Pintura')] })

    expect(screen.getByRole('button', { name: 'Remover Pintura' })).toBeDisabled()
  })

  it('cancela a edição sem salvar', async () => {
    const { user, onSave } = renderManager({ services: [service('Pintura')] })

    await user.click(screen.getByRole('button', { name: 'Adicionar serviço' }))
    await user.type(screen.getByLabelText('Nome do serviço'), 'Textura')
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(onSave).not.toHaveBeenCalled()
    expect(screen.queryByLabelText('Nome do serviço')).not.toBeInTheDocument()
  })

  it('mantém o formulário aberto quando o salvamento falha', async () => {
    const { user, onSave } = renderManager({ services: [service('Pintura')], saved: false })

    await user.click(screen.getByRole('button', { name: 'Adicionar serviço' }))
    await user.type(screen.getByLabelText('Nome do serviço'), '  Textura   grafiato ')
    await user.click(screen.getByRole('button', { name: 'Salvar serviço' }))

    // O nome é salvo sem espaços extras.
    expect(onSave).toHaveBeenCalledWith([service('Pintura'), service('Textura grafiato')])
    expect(screen.getByLabelText('Nome do serviço')).toBeInTheDocument()
  })

  it('oferece apenas as sugestões que ainda não estão na lista', () => {
    renderManager({ services: [service('Pintura residencial')], suggestions: ['Pintura residencial', 'Fachadas'] })

    expect(screen.getByText('Sugestões para a sua categoria')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Fachadas' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pintura residencial' })).not.toBeInTheDocument()
  })
})
