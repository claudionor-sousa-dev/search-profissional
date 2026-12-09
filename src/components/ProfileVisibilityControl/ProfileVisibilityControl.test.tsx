import { screen, waitFor, within } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { SubscriptionStatus, type SubscriptionAccess } from '../../interfaces/SubscriptionInterface'
import { renderWithRouter } from '../../test/test-utils'
import { ProfileVisibilityControl } from './ProfileVisibilityControl'

type Props = ComponentProps<typeof ProfileVisibilityControl>

const ACCESS: Record<'notStarted' | 'trial' | 'expired' | 'pending', SubscriptionAccess> = {
  notStarted: { status: SubscriptionStatus.NotStarted, canPublish: false, trialAvailable: true, trialDaysLeft: null, accessEndsAt: null },
  trial: { status: SubscriptionStatus.Trial, canPublish: true, trialAvailable: false, trialDaysLeft: 2, accessEndsAt: '2030-01-01T00:00:00.000Z' },
  expired: { status: SubscriptionStatus.Expired, canPublish: false, trialAvailable: false, trialDaysLeft: null, accessEndsAt: null },
  pending: { status: SubscriptionStatus.PendingPayment, canPublish: false, trialAvailable: false, trialDaysLeft: null, accessEndsAt: null },
}

function renderControl(access: SubscriptionAccess, profileActive: boolean, saved = true) {
  const onChange = vi.fn<Props['onChange']>().mockResolvedValue(saved)
  const result = renderWithRouter(
    <ProfileVisibilityControl id="perfil" profileActive={profileActive} access={access} onChange={onChange} />,
  )
  return { ...result, onChange }
}

describe('ProfileVisibilityControl', () => {
  it('na primeira ativação, confirma o início do período gratuito de 3 dias', async () => {
    const { user, onChange } = renderControl(ACCESS.notStarted, false)
    expect(screen.getByText(/3 dias gratuitos/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ativar meu perfil' }))
    const dialog = screen.getByRole('dialog', { name: 'Ativar seu perfil?' })
    expect(dialog).toHaveTextContent('período gratuito de 3 dias')
    expect(dialog).toHaveTextContent('concedido uma única vez')
    expect(onChange).not.toHaveBeenCalled()

    await user.click(within(dialog).getByRole('button', { name: 'Ativar e iniciar teste' }))

    expect(onChange).toHaveBeenCalledWith(true)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('mantém a confirmação aberta se a ativação falhar', async () => {
    const { user } = renderControl(ACCESS.notStarted, false, false)

    await user.click(screen.getByRole('button', { name: 'Ativar meu perfil' }))
    await user.click(screen.getByRole('button', { name: 'Ativar e iniciar teste' }))

    expect(screen.getByRole('dialog', { name: 'Ativar seu perfil?' })).toBeInTheDocument()
  })

  it('pede confirmação para desativar durante o teste', async () => {
    const { user, onChange } = renderControl(ACCESS.trial, true)

    await user.click(screen.getByRole('switch'))
    const dialog = screen.getByRole('dialog', { name: 'Desativar seu perfil?' })
    await user.click(within(dialog).getByRole('button', { name: 'Desativar perfil' }))

    expect(onChange).toHaveBeenCalledWith(false)
  })

  it('bloqueia a ativação sem período gratuito nem assinatura e oferece a assinatura', () => {
    renderControl(ACCESS.expired, false)

    expect(screen.getByRole('switch')).toBeDisabled()
    expect(screen.getByRole('link', { name: 'Assinar agora' })).toHaveAttribute('href', '/painel/assinatura')
  })

  it('com pagamento em análise, bloqueia sem oferecer uma nova assinatura', () => {
    renderControl(ACCESS.pending, false)

    expect(screen.getByRole('switch')).toBeDisabled()
    expect(screen.queryByRole('link', { name: 'Assinar agora' })).not.toBeInTheDocument()
  })
})
