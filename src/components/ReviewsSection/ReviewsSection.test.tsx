import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { readDatabase } from '../../services/mocks/database'
import * as reviewService from '../../services/reviewService'
import { ReviewsSection } from './ReviewsSection'

const PROVIDER_ID = 'p-01' // Carlos Mendes: 8 avaliações fictícias

/** Notas exibidas na lista, na ordem em que aparecem. */
function shownRatings(): number[] {
  return screen.getAllByRole('article').map((article) => {
    const label = within(article).getByRole('img', { name: /^Nota/ }).getAttribute('aria-label') ?? ''
    return Number(label.replace(/\D+(\d),(\d).*/, '$1.$2'))
  })
}

function setup(providerId = PROVIDER_ID) {
  const user = userEvent.setup({ delay: null })
  render(<ReviewsSection providerId={providerId} providerName="Carlos Mendes" />)
  return user
}

describe('ReviewsSection', () => {
  it('mostra a média, o total e a distribuição das notas', async () => {
    setup()
    const ratings = readDatabase().reviews.filter((review) => review.providerId === PROVIDER_ID)
    const fiveStars = ratings.filter((review) => review.rating === 5).length

    expect(await screen.findByText(`${ratings.length} avaliações`)).toBeInTheDocument()
    expect(screen.getByText('4,1')).toBeInTheDocument()
    const fiveRow = within(screen.getByRole('list', { name: 'Distribuição das notas' })).getByText('5 estrelas').closest('li')
    expect(fiveRow).toHaveTextContent(`${fiveStars} (${Math.round((fiveStars / ratings.length) * 100)}%)`)
  })

  it('lista as mais recentes primeiro, com a resposta do prestador, e carrega mais sob demanda', async () => {
    const user = setup()
    await screen.findAllByRole('article')

    expect(screen.getAllByRole('article')).toHaveLength(5)
    expect(screen.getByText('Mostrando 5 de 8')).toBeInTheDocument()
    expect(screen.getByText('Resposta de Carlos Mendes')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ver mais avaliações' }))
    expect(screen.getAllByRole('article')).toHaveLength(8)
    expect(screen.queryByRole('button', { name: 'Ver mais avaliações' })).not.toBeInTheDocument()
  })

  it('ordena pelas melhores avaliações', async () => {
    const user = setup()
    await screen.findAllByRole('article')

    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'melhores')
    await user.click(screen.getByRole('button', { name: 'Ver mais avaliações' }))

    const ratings = shownRatings()
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a))
    expect(ratings[0]).toBe(5)
    expect(ratings.at(-1)).toBe(2)
  })

  it('mostra o estado vazio quando o profissional ainda não foi avaliado', async () => {
    setup('p-16')
    expect(await screen.findByText('Ainda não há avaliações')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Distribuição das notas' })).not.toBeInTheDocument()
  })

  it('mostra o erro e permite tentar novamente', async () => {
    vi.spyOn(reviewService, 'getProfessionalReviews').mockRejectedValueOnce(new Error('falha de rede'))
    const user = setup()

    expect(await screen.findByText('Não foi possível carregar as avaliações')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByText('8 avaliações')).toBeInTheDocument()
  })
})
