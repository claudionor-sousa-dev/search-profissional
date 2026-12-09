import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../../test/test-utils'

describe('Recuperação de senha', () => {
  it('valida o e-mail antes de enviar', async () => {
    const { user } = renderApp('/recuperar-senha')
    const email = await screen.findByLabelText('E-mail')

    await user.click(screen.getByRole('button', { name: 'Enviar instruções' }))
    expect(screen.getByText('Informe seu e-mail.')).toBeInTheDocument()
    expect(email).toHaveFocus()

    await user.type(email, 'email-invalido')
    await user.click(screen.getByRole('button', { name: 'Enviar instruções' }))
    expect(screen.getByText('Informe um e-mail válido.')).toBeInTheDocument()
  })

  it('confirma o envio das instruções e oferece a volta ao login', async () => {
    const { user } = renderApp('/recuperar-senha')

    await user.type(await screen.findByLabelText('E-mail'), 'cliente@exemplo.com')
    await user.click(screen.getByRole('button', { name: 'Enviar instruções' }))

    const heading = await screen.findByRole('heading', { name: 'Verifique seu e-mail' })
    const confirmation = heading.closest('[role="status"]')
    expect(confirmation).toHaveTextContent('Se existir uma conta para cliente@exemplo.com')
    expect(screen.getByRole('link', { name: 'Voltar para o login' })).toHaveAttribute('href', '/login')
  })
})
