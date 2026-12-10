import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase, writeDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { renderApp, signIn } from '../../../test/test-utils'

const demoProvider = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)

async function openPreview() {
  await signIn('provider')
  renderApp('/painel/visualizar')
  await screen.findByRole('heading', { name: 'Como os clientes veem seu perfil' })
}

describe('Painel do prestador: pré-visualização do perfil', () => {
  it('mostra o perfil público e o link para a página publicada quando está ativo', async () => {
    await openPreview()

    expect(screen.getByText('Seu perfil está ativo: esta é a página que os clientes encontram.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Carlos Mendes' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Abrir página pública/ })).toHaveAttribute(
      'href',
      `/profissional/${demoProvider()?.slug}`,
    )
    expect(screen.getByRole('link', { name: /Editar perfil/ })).toHaveAttribute('href', '/painel/perfil')
  })

  it('avisa que o perfil inativo só é visto pelo próprio prestador', async () => {
    writeDatabase((db) => {
      const provider = db.providers.find((item) => item.id === DEMO_PROVIDER_ID)
      if (provider) provider.active = false
    })
    await openPreview()

    expect(screen.getByText(/Seu perfil está inativo: apenas você vê esta pré-visualização. Ative-o/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Abrir página pública/ })).not.toBeInTheDocument()
  })
})

describe('Painel do prestador: pré-visualização e orçamentos', () => {
  it('mostra o botão de orçamento desabilitado, sem permitir pedir a si mesmo', async () => {
    await openPreview()
    const buttons = screen.getAllByRole('button', { name: 'Solicitar orçamento' })
    expect(buttons.length).toBeGreaterThan(0)
    buttons.forEach((button) => expect(button).toBeDisabled())
  })

  it('não oferece salvar o próprio perfil nos favoritos', async () => {
    await openPreview()
    expect(screen.queryByRole('button', { name: /nos favoritos/ })).not.toBeInTheDocument()
  })
})
