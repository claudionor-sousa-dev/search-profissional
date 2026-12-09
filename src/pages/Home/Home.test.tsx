import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { currentPath, renderApp } from '../../test/test-utils'

describe('Página inicial', () => {
  it('pesquisa um serviço e leva aos resultados', async () => {
    const { user } = renderApp('/')

    const [serviceField] = screen.getAllByLabelText('Serviço')
    await user.type(serviceField, 'encanador')
    const [searchButton] = screen.getAllByRole('button', { name: 'Buscar' })
    await user.click(searchButton)

    await waitFor(() => expect(currentPath()).toBe('/buscar?q=encanador'))
    expect(await screen.findByRole('heading', { level: 1, name: 'Resultados para “encanador”' })).toBeInTheDocument()
  })

  it('lista as categorias com link para a busca filtrada', async () => {
    renderApp('/')

    const links = await screen.findAllByRole('link', { name: /Eletricista/ })
    expect(links.map((link) => link.getAttribute('href'))).toContain('/buscar?categoria=eletricista')
  })

  it('mostra apenas profissionais em destaque com perfil público', async () => {
    renderApp('/')

    // Destaques da base de demonstração com perfil público (Ana Paula Pinturas também é destaque,
    // mas o período gratuito dela terminou sem assinatura).
    const visible = ['Carlos Mendes', 'Hidro Rápido', 'Base Forte Reformas', 'Portões Silva', 'Clima Ideal', 'Garagem 81 Auto Center']
    for (const name of visible) expect(await screen.findByRole('link', { name })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Ana Paula Pinturas' })).not.toBeInTheDocument()
  })
})
