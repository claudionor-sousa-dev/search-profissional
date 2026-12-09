import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase } from '../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../services/mocks/demoAccounts'
import { renderApp } from '../../test/test-utils'

const demo = () => {
  const provider = readDatabase().providers.find((item) => item.id === DEMO_PROVIDER_ID)
  if (!provider) throw new Error('Prestador de demonstração não encontrado.')
  return provider
}

describe('Perfil público do profissional', () => {
  it('exibe nome, descrição, serviços e regiões atendidas', async () => {
    const provider = demo()
    renderApp(`/profissional/${provider.slug}`)

    expect(await screen.findByRole('heading', { level: 1, name: provider.name })).toBeInTheDocument()
    expect(screen.getByText(provider.about)).toBeInTheDocument()
    for (const service of provider.services) expect(screen.getByText(service.name)).toBeInTheDocument()
    const areas = screen.getByRole('list', { name: 'Regiões atendidas' })
    for (const area of provider.serviceAreas) expect(within(areas).getByText(area)).toBeInTheDocument()
  })

  it('oferece contato pelo WhatsApp com mensagem pronta, em nova aba', async () => {
    const provider = demo()
    renderApp(`/profissional/${provider.slug}`)

    const [whatsapp] = await screen.findAllByRole('link', { name: /Conversar no WhatsApp/ })
    const url = new URL(whatsapp.getAttribute('href') ?? '')
    expect(url.origin + url.pathname).toBe(`https://wa.me/${provider.whatsapp}`)
    expect(url.searchParams.get('text')).toBe(
      `Olá, ${provider.name}! Encontrei seu perfil no Achei e gostaria de solicitar um orçamento.`,
    )
    expect(whatsapp).toHaveAttribute('target', '_blank')
    expect(whatsapp).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByRole('link', { name: /^\(11\)/ })).toHaveAttribute('href', `tel:+${provider.phone}`)
  })

  it('não exibe perfis desativados', async () => {
    renderApp('/profissional/ana-paula-pinturas') // período gratuito encerrado sem assinatura

    expect(await screen.findByText('Perfil não encontrado')).toBeInTheDocument()
    const links = screen.getAllByRole('link', { name: 'Buscar profissionais' })
    expect(links.some((link) => link.getAttribute('href') === '/buscar')).toBe(true)
  })
})
