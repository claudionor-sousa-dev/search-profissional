import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readDatabase, writeDatabase } from '../../../services/mocks/database'
import { DEMO_PROVIDER_ID } from '../../../services/mocks/demoAccounts'
import { getSession } from '../../../services/session'
import { renderApp, signIn } from '../../../test/test-utils'

const demoAccount = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)

async function openProfile() {
  await signIn('provider')
  const { user } = renderApp('/painel/perfil')
  await screen.findByRole('heading', { name: 'Meu perfil', level: 1 })
  return user
}

describe('Painel do prestador: edição do perfil', () => {
  it('carrega os dados atuais no formulário', async () => {
    await openProfile()
    const account = demoAccount()

    expect(screen.getByLabelText('Nome completo')).toHaveValue(account?.name)
    expect(screen.getByLabelText('Especialidade')).toHaveValue(account?.specialty)
    expect(screen.getByLabelText('Cidade')).toHaveValue(account?.location.city)
    expect(screen.getByRole('button', { name: 'Salvar alterações' })).toBeDisabled()
  })

  it('salva as alterações e atualiza o nome exibido na sessão', async () => {
    const user = await openProfile()

    await user.clear(screen.getByLabelText('Especialidade'))
    await user.type(screen.getByLabelText('Especialidade'), 'Eletricista industrial')
    await user.clear(screen.getByLabelText('Nome completo'))
    await user.type(screen.getByLabelText('Nome completo'), 'Carlos Mendes Junior')
    expect(screen.getByText('Você tem alterações não salvas.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(await screen.findByText('Perfil atualizado com sucesso.')).toBeInTheDocument()
    expect(demoAccount()).toMatchObject({ specialty: 'Eletricista industrial', name: 'Carlos Mendes Junior' })
    expect(getSession()?.user.name).toBe('Carlos Mendes Junior')
    expect(screen.queryByText('Você tem alterações não salvas.')).not.toBeInTheDocument()
  })

  it('descarta as alterações não salvas', async () => {
    const user = await openProfile()
    const original = demoAccount()?.specialty

    await user.clear(screen.getByLabelText('Especialidade'))
    await user.type(screen.getByLabelText('Especialidade'), 'Outra especialidade')
    await user.click(screen.getByRole('button', { name: 'Descartar' }))

    expect(screen.getByLabelText('Especialidade')).toHaveValue(original)
    expect(demoAccount()?.specialty).toBe(original)
  })

  it('não salva com campos obrigatórios vazios ou inválidos', async () => {
    const user = await openProfile()

    await user.clear(screen.getByLabelText('Especialidade'))
    await user.clear(screen.getByLabelText('WhatsApp'))
    await user.type(screen.getByLabelText('WhatsApp'), '1134567890')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(screen.getByText('Informe sua especialidade.')).toBeInTheDocument()
    expect(screen.getByText('Informe um celular válido com DDD.')).toBeInTheDocument()
    expect(demoAccount()?.specialty).not.toBe('')
  })
})

describe('Painel do prestador: edição do perfil verificado', () => {
  function markDemoAsVerified() {
    writeDatabase((db) => {
      const demo = db.providers.find((provider) => provider.id === DEMO_PROVIDER_ID)
      if (demo) demo.verification = { ...demo.verification, status: 'verificado', reviewedAt: new Date().toISOString() }
    })
  }

  async function changeCpf(user: Awaited<ReturnType<typeof openProfile>>) {
    await user.clear(screen.getByLabelText('CPF'))
    await user.type(screen.getByLabelText('CPF'), '52998224725')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))
  }

  it('CA-07: avisa antes de salvar e remove o selo ao confirmar a troca do CPF', async () => {
    markDemoAsVerified()
    const user = await openProfile()

    await changeCpf(user)
    const dialog = await screen.findByRole('dialog', { name: 'Remover o selo de verificado?' })
    await user.click(within(dialog).getByRole('button', { name: 'Salvar mesmo assim' }))

    expect(await screen.findByText(/Solicite a verificação novamente/)).toBeInTheDocument()
    expect(demoAccount()).toMatchObject({ document: '529.982.247-25', verification: { status: 'nao-solicitada' } })
  })

  it('não salva nada quando o prestador cancela o aviso', async () => {
    markDemoAsVerified()
    const before = demoAccount()?.document
    const user = await openProfile()

    await changeCpf(user)
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancelar' }))

    expect(demoAccount()).toMatchObject({ document: before, verification: { status: 'verificado' } })
    expect(screen.getByText('Você tem alterações não salvas.')).toBeInTheDocument()
  })
})
