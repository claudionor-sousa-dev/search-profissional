import { describe, expect, it } from 'vitest'
import { DEFAULT_AVAILABILITY } from '../config/availabilityOptions'
import { signIn } from '../test/test-utils'
import { readDatabase } from './mocks/database'
import { DEMO_PROVIDER_ID } from './mocks/demoAccounts'
import { updateMyProviderAccount } from './providerAccountService'

const demoAvailability = () => readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)?.availability

describe('providerAccountService: disponibilidade', () => {
  it('salva a disponibilidade do próprio prestador', async () => {
    await signIn('provider')
    await updateMyProviderAccount({ availability: { ...DEFAULT_AVAILABILITY, workingDays: [0, 6], emergency: true } })

    expect(demoAvailability()).toMatchObject({ workingDays: [0, 6], emergency: true })
  })

  it('recusa configurações inválidas, mesmo que o formulário seja contornado', async () => {
    await signIn('provider')
    const before = demoAvailability()

    await expect(
      updateMyProviderAccount({ availability: { ...DEFAULT_AVAILABILITY, startTime: '20:00', endTime: '07:00' } }),
    ).rejects.toThrow('O horário de início deve ser anterior ao de término.')
    expect(demoAvailability()).toEqual(before)
  })
})
