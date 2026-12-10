import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RESPONSE_TIME_OPTIONS } from '../../config/availabilityOptions'
import { EMPTY_SEARCH_FILTERS } from '../../config/searchOptions'
import type { Professional } from '../../interfaces/ProfessionalInterface'
import { searchProfessionals } from '../../services/professionalService'
import { currentPath, renderApp } from '../../test/test-utils'

const results = () => screen.getByRole('region', { name: /encontrad/ })
const panel = () => screen.getByRole('complementary', { name: 'Filtros' })

/** Nomes dos cards na ordem exibida (o primeiro link de cada card é o nome). */
const shownNames = () =>
  within(results())
    .getAllByRole('article')
    .map((card) => within(card).getAllByRole('link')[0].textContent)

const allPublic = () => searchProfessionals(EMPTY_SEARCH_FILTERS)
const names = (list: Professional[]) => list.map((professional) => professional.name)
const countText = (count: number) => (count === 1 ? '1 profissional encontrado' : `${count} profissionais encontrados`)
const rank = (professional: Professional) =>
  RESPONSE_TIME_OPTIONS.findIndex((option) => option.value === professional.availability.responseTime)

describe('Busca: filtros avançados e ordenação', () => {
  it('CA-01: o filtro de 4 estrelas mostra só médias a partir de 4 e vira chip', async () => {
    const expected = (await allPublic()).filter((item) => item.rating.total > 0 && item.rating.average >= 4)
    expect(expected.length).toBeGreaterThan(0)
    const { user } = renderApp('/buscar')
    await screen.findByText(countText((await allPublic()).length))

    await user.click(within(panel()).getByRole('radio', { name: '4 estrelas ou mais' }))

    expect(await screen.findByText(countText(expected.length))).toBeInTheDocument()
    expect(shownNames().sort()).toEqual(names(expected).sort())
    expect(currentPath()).toBe('/buscar?avaliacao=4')
    expect(within(screen.getByRole('list', { name: 'Filtros ativos' })).getByText('4 estrelas ou mais')).toBeInTheDocument()
  })

  it('CA-02: "melhor avaliados" segue a média decrescente, com os sem avaliações por último', async () => {
    const all = await allPublic()
    const { user } = renderApp('/buscar')
    await screen.findByText(countText(all.length))

    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'Melhor avaliados')

    expect(currentPath()).toBe('/buscar?ordem=avaliacao')
    await screen.findByText('Ordem: Melhor avaliados')
    const byName = new Map(all.map((item) => [item.name, item]))
    const shown = shownNames().map((name) => byName.get(name ?? ''))
    const averages = shown.map((item) => (item && item.rating.total > 0 ? item.rating.average : -1))
    expect(averages).toEqual([...averages].sort((a, b) => b - a))
  })

  it('CA-03: restaura filtros e ordenação a partir da URL', async () => {
    renderApp('/buscar?avaliacao=4.5&fotos=sim&resposta=ate-3h&verificados=sim&ordem=resposta')

    await screen.findByRole('region', { name: /encontrad/ })
    expect(within(panel()).getByRole('radio', { name: '4,5 estrelas ou mais' })).toBeChecked()
    expect(within(panel()).getByRole('radio', { name: 'Em até 3 horas' })).toBeChecked()
    expect(within(panel()).getByRole('checkbox', { name: 'Com fotos na galeria' })).toBeChecked()
    expect(within(panel()).getByRole('checkbox', { name: 'Somente verificados' })).toBeChecked()
    expect(screen.getByLabelText('Ordenar por')).toHaveValue('resposta')
    const chips = within(screen.getByRole('list', { name: 'Filtros ativos' }))
    for (const label of ['4,5 estrelas ou mais', 'Responde em até 3 horas', 'Com fotos na galeria', 'Somente verificados', 'Ordem: Resposta mais rápida']) {
      expect(chips.getByText(label)).toBeInTheDocument()
    }
  })

  it('CA-04: ignora parâmetros inválidos sem erro', async () => {
    const all = await allPublic()
    renderApp('/buscar?avaliacao=7&resposta=amanha&ordem=preco&fotos=talvez&verificados=1')

    expect(await screen.findByText(countText(all.length))).toBeInTheDocument()
    expect(screen.getByLabelText('Ordenar por')).toHaveValue('')
    expect(within(panel()).getByRole('radio', { name: 'Qualquer avaliação' })).toBeChecked()
    expect(screen.queryByRole('list', { name: 'Filtros ativos' })).not.toBeInTheDocument()
  })

  it('CA-05: "até 3 horas" filtra pelo prazo e "resposta mais rápida" ordena por ele', async () => {
    const all = await allPublic()
    const limit = RESPONSE_TIME_OPTIONS.findIndex((option) => option.value === 'ate-3h')
    const expected = all.filter((item) => rank(item) <= limit)
    expect(expected.length).toBeGreaterThan(0)
    expect(expected.length).toBeLessThan(all.length)
    const { user } = renderApp('/buscar?resposta=ate-3h')

    expect(await screen.findByText(countText(expected.length))).toBeInTheDocument()
    expect(shownNames().sort()).toEqual(names(expected).sort())

    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'Resposta mais rápida')
    await screen.findByText('Ordem: Resposta mais rápida')
    const byName = new Map(all.map((item) => [item.name, item]))
    const ranks = shownNames().map((name) => rank(byName.get(name ?? '') ?? all[0]))
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
  })

  it('CA-06: com fotos e somente verificados filtram, e o chip desfaz o filtro', async () => {
    const all = await allPublic()
    const expected = all.filter((item) => item.gallery.length > 0 && item.verified)
    const withPhotos = all.filter((item) => item.gallery.length > 0)
    expect(expected.length).toBeGreaterThan(0)
    const { user } = renderApp('/buscar?fotos=sim&verificados=sim')

    expect(await screen.findByText(countText(expected.length))).toBeInTheDocument()
    expect(shownNames().sort()).toEqual(names(expected).sort())

    await user.click(within(screen.getByRole('list', { name: 'Filtros ativos' })).getByRole('button', { name: /Somente verificados/ }))

    expect(currentPath()).toBe('/buscar?fotos=sim')
    expect(await screen.findByText(countText(withPhotos.length))).toBeInTheDocument()
  })

  it('"Limpar filtros" também volta a ordenação para relevância', async () => {
    const all = await allPublic()
    const { user } = renderApp('/buscar?ordem=avaliacao')
    await screen.findByText(countText(all.length))

    await user.click(within(panel()).getByRole('button', { name: 'Limpar filtros' }))

    expect(currentPath()).toBe('/buscar')
    expect(screen.getByLabelText('Ordenar por')).toHaveValue('')
  })
})
