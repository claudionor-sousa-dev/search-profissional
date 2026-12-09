import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { getSection, renderApp, setFixedDate, signIn } from '../../../test/test-utils'

const demoAvailability = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)?.availability

async function openAvailability() {
  await signIn('provider')
  const { user } = renderApp('/painel/disponibilidade')
  await screen.findByRole('heading', { name: 'Disponibilidade', level: 1 })
  return user
}

describe('Painel do prestador: disponibilidade', () => {
  beforeEach(() => {
    setFixedDate(new Date(2026, 11, 9, 10, 0)) // quarta-feira
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('carrega a configuração atual e mostra como aparece para os clientes', async () => {
    await openAvailability()

    expect(screen.getByRole('radio', { name: /^Disponível\s*Aceitando/ })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Sábado' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Domingo' })).not.toBeChecked()
    expect(screen.getByLabelText('Prazo médio de resposta')).toHaveValue('ate-3h')
    expect(getSection('Situação atual')).toHaveTextContent('Como aparece para os clientes hoje:Disponível hoje')
    expect(screen.getByRole('button', { name: 'Salvar disponibilidade' })).toBeDisabled()
  })

  it('valida dias e horários antes de salvar', async () => {
    const user = await openAvailability()

    for (const day of ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']) {
      await user.click(screen.getByRole('checkbox', { name: day }))
    }
    await user.clear(screen.getByLabelText('Início do atendimento'))
    await user.type(screen.getByLabelText('Início do atendimento'), '19:00')
    await user.click(screen.getByRole('button', { name: 'Salvar disponibilidade' }))

    expect(screen.getByText('Escolha pelo menos um dia de atendimento.')).toBeInTheDocument()
    expect(screen.getByText('O horário de início deve ser anterior ao de término.')).toBeInTheDocument()
    expect(demoAvailability()?.workingDays).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('informa a volta em breve com data, prazo de resposta e emergências', async () => {
    const user = await openAvailability()

    await user.click(screen.getByRole('radio', { name: /^Disponível em breve/ }))
    await user.type(screen.getByLabelText(/Disponível a partir de/), '2026-12-15')
    expect(getSection('Situação atual')).toHaveTextContent('Disponível em breve (a partir de 15/12)')
    await user.selectOptions(screen.getByLabelText('Prazo médio de resposta'), 'ate-1h')
    await user.click(screen.getByRole('switch', { name: 'Atendimento emergencial' }))
    await user.click(screen.getByRole('button', { name: 'Salvar disponibilidade' }))

    expect(await screen.findByText('Disponibilidade atualizada.')).toBeInTheDocument()
    expect(demoAvailability()).toMatchObject({
      status: 'em-breve',
      nextAvailableDate: '2026-12-15',
      responseTime: 'ate-1h',
      emergency: true,
    })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Salvar disponibilidade' })).toBeDisabled())
  })

  it('marca como indisponível e descarta alterações não salvas', async () => {
    const user = await openAvailability()

    await user.click(screen.getByRole('radio', { name: /^Indisponível/ }))
    await user.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(screen.getByRole('radio', { name: /^Disponível\s*Aceitando/ })).toBeChecked()

    await user.click(screen.getByRole('radio', { name: /^Indisponível/ }))
    await user.click(screen.getByRole('button', { name: 'Salvar disponibilidade' }))
    expect(await screen.findByText('Disponibilidade atualizada.')).toBeInTheDocument()
    expect(demoAvailability()?.status).toBe('indisponivel')
    expect(within(getSection('Situação atual')).getByText('Indisponível no momento')).toBeInTheDocument()
  })
})
