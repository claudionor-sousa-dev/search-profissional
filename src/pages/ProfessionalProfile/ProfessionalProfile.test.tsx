import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase } from '../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../services/mocks/demoAccounts'
import { renderApp } from '../../test/test-utils'
import { toLocalDateKey } from '../../utils/availability'
import { getProviderDisplayName } from '../../utils/providerMapper'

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

  it('resume a nota no topo e exibe a seção de avaliações', async () => {
    renderApp(`/profissional/${demo().slug}`)

    const ratingLink = await screen.findByRole('link', { name: /4,1\s*\(8 avaliações\)/ })
    expect(ratingLink).toHaveAttribute('href', '#avaliacoes')
    expect(within(ratingLink).getByRole('img', { name: 'Nota 4,1 de 5' })).toBeInTheDocument()

    const section = screen.getByRole('region', { name: /Avaliações/ })
    expect(await within(section).findByRole('list', { name: 'Distribuição das notas' })).toBeInTheDocument()
    expect(within(section).getAllByRole('article').length).toBeGreaterThan(0)
  })

  it('indica quando o profissional ainda não foi avaliado', async () => {
    const provider = readDatabase().providers.find((item) => item.id === 'p-16')
    renderApp(`/profissional/${provider?.slug}`)

    expect(await screen.findByText('Sem avaliações ainda')).toBeInTheDocument()
    expect(await screen.findByText('Ainda não há avaliações')).toBeInTheDocument()
  })

  it('mostra a disponibilidade, os dias e horários de atendimento', async () => {
    renderApp(`/profissional/${demo().slug}`)

    const section = await screen.findByRole('region', { name: 'Disponibilidade e horários' })
    expect(section).toHaveTextContent('Dias de atendimentoSegunda a sábado')
    expect(section).toHaveTextContent('Horário08:00 às 18:00')
    expect(section).toHaveTextContent('RespondeEm até 3 horas')
    expect(section).toHaveTextContent('Atendimento emergencialNão atende emergências')
    expect(screen.queryByText('Atende emergências')).not.toBeInTheDocument()
  })

  it('registra a visita e os cliques de contato nas estatísticas do prestador', async () => {
    const provider = demo()
    const today = () =>
      readDatabase().profileStats.find((day) => day.providerId === provider.id && day.date === toLocalDateKey(Date.now()))
    const before = { views: today()?.views ?? 0, whatsappClicks: today()?.whatsappClicks ?? 0 }
    const { user } = renderApp(`/profissional/${provider.slug}`)

    await screen.findByRole('heading', { level: 1, name: provider.name })
    await expect.poll(() => today()?.views).toBe(before.views + 1)

    const [whatsapp] = screen.getAllByRole('link', { name: /Conversar no WhatsApp/ })
    whatsapp.addEventListener('click', (event) => event.preventDefault())
    await user.click(whatsapp)
    await expect.poll(() => today()?.whatsappClicks).toBe(before.whatsappClicks + 1)
  })
})

describe('Perfil público: verificação', () => {
  const providerById = (id: string) => {
    const provider = readDatabase().providers.find((item) => item.id === id)
    if (!provider) throw new Error(`Prestador ${id} não encontrado.`)
    return provider
  }

  it('exibe o selo em perfis verificados', async () => {
    const verified = readDatabase().providers.find((item) => item.verification.status === 'verificado' && item.active)
    if (!verified) throw new Error('Nenhum perfil verificado ativo na base de demonstração.')
    renderApp(`/profissional/${verified.slug}`)

    await screen.findByRole('heading', { level: 1, name: getProviderDisplayName(verified) })
    expect(screen.getByText('Perfil verificado')).toBeInTheDocument()
  })

  it('CA-05: não expõe o CPF/CNPJ nem os dados da análise no perfil público', async () => {
    const provider = providerById('p-09') // pedido rejeitado, com motivo registrado
    renderApp(`/profissional/${provider.slug}`)

    await screen.findByRole('heading', { level: 1, name: getProviderDisplayName(provider) })
    const html = document.body.innerHTML
    expect(html).not.toContain(provider.document)
    expect(html).not.toContain(provider.document.replace(/\D/g, ''))
    expect(html).not.toContain(provider.verification.rejectionReason ?? '—')
    expect(screen.queryByText('Perfil verificado')).not.toBeInTheDocument()
  })

  it('CA-05: salvar o profissional atualiza o botão e o contador do cabeçalho', async () => {
    const provider = demo()
    const { user } = renderApp(`/profissional/${provider.slug}`)
    const name = getProviderDisplayName(provider)

    const button = await screen.findByRole('button', { name: `Salvar ${name} nos favoritos` })
    expect(button).toHaveTextContent('Salvar')
    expect(screen.getByRole('link', { name: 'Favoritos (0 perfis salvos)' })).toBeInTheDocument()

    await user.click(button)

    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button).toHaveTextContent('Salvo')
    expect(screen.getByRole('link', { name: 'Favoritos (1 perfil salvo)' })).toBeInTheDocument()
  })
})
