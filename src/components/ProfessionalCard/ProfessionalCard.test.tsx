import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Professional } from '../../interfaces/ProfessionalInterface'
import { readDatabase } from '../../services/mocks/database'
import { renderWithRouter } from '../../test/test-utils'
import { toProfessional } from '../../utils/providerMapper'
import { ProfessionalCard } from './ProfessionalCard'

function buildProfessional(overrides: Partial<Professional> = {}): Professional {
  const db = readDatabase()
  const account = db.providers.find((provider) => provider.id === 'p-01')
  if (!account) throw new Error('Prestador de exemplo não encontrado.')
  return { ...toProfessional(account, db.categories), ...overrides }
}

describe('ProfessionalCard', () => {
  it('exibe nome, especialidade, localização, resumo e link para o perfil', () => {
    const professional = buildProfessional({
      name: 'Maria Souza',
      specialty: 'Eletricista residencial',
      summary: 'Instalações e reparos com garantia.',
      location: { city: 'Campinas', state: 'SP' },
      yearsOfExperience: 8,
    })
    renderWithRouter(<ProfessionalCard professional={professional} />)

    expect(screen.getByRole('heading', { level: 3, name: 'Maria Souza' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Maria Souza' })).toHaveAttribute('href', `/profissional/${professional.slug}`)
    expect(screen.getByText('Eletricista residencial')).toBeInTheDocument()
    expect(screen.getByText('Instalações e reparos com garantia.')).toBeInTheDocument()
    expect(screen.getByText(/Campinas/)).toBeInTheDocument()
    expect(screen.getByText('Profissional autônomo')).toBeInTheDocument()
  })

  it('mostra até três serviços e quantos ficaram de fora', () => {
    const services = ['A', 'B', 'C', 'D', 'E'].map((name) => ({ name: `Serviço ${name}`, description: '' }))
    renderWithRouter(<ProfessionalCard professional={buildProfessional({ services })} />)

    const tags = within(screen.getByRole('list', { name: 'Principais serviços' })).getAllByRole('listitem')
    expect(tags.map((tag) => tag.textContent)).toEqual(['Serviço A', 'Serviço B', 'Serviço C', '+2'])
  })

  it('destaca profissionais em destaque', () => {
    const { rerender } = renderWithRouter(<ProfessionalCard professional={buildProfessional({ featured: true })} />)
    expect(screen.getByText('Destaque')).toBeInTheDocument()

    rerender(<ProfessionalCard professional={buildProfessional({ featured: false })} />)
    expect(screen.queryByText('Destaque')).not.toBeInTheDocument()
  })

  it('mostra a nota média e a quantidade de avaliações, ou que ainda não há avaliações', () => {
    const { rerender } = renderWithRouter(
      <ProfessionalCard professional={buildProfessional({ rating: { average: 4.5, total: 12 } })} />,
    )
    expect(screen.getByText('4,5').closest('p')).toHaveTextContent('Nota 4,5(12 avaliações)')

    rerender(<ProfessionalCard professional={buildProfessional({ rating: { average: 0, total: 0 } })} />)
    expect(screen.getByText('Sem avaliações')).toBeInTheDocument()
  })

  it('mostra a disponibilidade e o selo de atendimento emergencial', () => {
    const base = buildProfessional()
    const { rerender } = renderWithRouter(
      <ProfessionalCard professional={{ ...base, availability: { ...base.availability, status: 'indisponivel' } }} />,
    )
    expect(screen.getByText('Indisponível no momento')).toBeInTheDocument()
    expect(screen.queryByText('Atende emergências')).not.toBeInTheDocument()

    rerender(
      <ProfessionalCard
        professional={{ ...base, availability: { ...base.availability, status: 'em-breve', emergency: true } }}
      />,
    )
    expect(screen.getByText('Disponível em breve')).toBeInTheDocument()
    expect(screen.getByText('Atende emergências')).toBeInTheDocument()
  })
})

describe('ProfessionalCard: verificação', () => {
  it('mostra o selo só em perfis verificados', () => {
    const { unmount } = renderWithRouter(<ProfessionalCard professional={buildProfessional({ verified: true })} />)
    expect(screen.getByText('Perfil verificado')).toBeInTheDocument()
    unmount()

    renderWithRouter(<ProfessionalCard professional={buildProfessional({ verified: false })} />)
    expect(screen.queryByText('Perfil verificado')).not.toBeInTheDocument()
  })
})
