import { describe, expect, it } from 'vitest'
import type { VerificationStatus } from '../interfaces/VerificationInterface'
import { signIn } from '../test/test-utils'
import { AuthorizationError } from './errors'
import { readDatabase, writeDatabase } from './mocks/database'
import { DEMO_PROVIDER_ID } from './mocks/demoAccounts'
import { updateMyProviderAccount } from './providerAccountService'
import {
  approveVerification,
  listVerificationRequests,
  rejectVerification,
  requestMyVerification,
} from './verificationService'

const verificationOf = (id: string) => readDatabase().providers.find((provider) => provider.id === id)?.verification

function setStatus(id: string, status: VerificationStatus) {
  writeDatabase((db) => {
    const provider = db.providers.find((item) => item.id === id)
    if (provider) provider.verification = { ...provider.verification, status, requestedAt: new Date().toISOString() }
  })
}

describe('verificationService: pedido do prestador', () => {
  it('CA-01: envia o pedido e o status passa a em análise, visível na fila do administrador', async () => {
    await signIn('provider')
    const account = await requestMyVerification()

    expect(account.verification).toMatchObject({ status: 'em-analise', reviewedAt: null, rejectionReason: null })
    expect(account.verification.requestedAt).not.toBeNull()

    await signIn('admin')
    const queue = await listVerificationRequests('em-analise')
    expect(queue.map((request) => request.providerId)).toContain(DEMO_PROVIDER_ID)
  })

  it('não aceita um segundo pedido enquanto o primeiro está em análise', async () => {
    await signIn('provider')
    await requestMyVerification()

    await expect(requestMyVerification()).rejects.toThrow('Seu pedido de verificação já está em análise.')
  })

  it('exige CPF/CNPJ preenchido para solicitar (RN-04)', async () => {
    writeDatabase((db) => {
      const demo = db.providers.find((provider) => provider.id === DEMO_PROVIDER_ID)
      if (demo) demo.document = ''
    })
    await signIn('provider')

    await expect(requestMyVerification()).rejects.toThrow(/Complete o nome e o CPF\/CNPJ/)
    expect(verificationOf(DEMO_PROVIDER_ID)?.status).toBe('nao-solicitada')
  })

  it('CA-04: permite pedir de novo depois de uma rejeição', async () => {
    setStatus(DEMO_PROVIDER_ID, 'rejeitado')
    await signIn('provider')

    await expect(requestMyVerification()).resolves.toMatchObject({ verification: { status: 'em-analise' } })
  })
})

describe('verificationService: análise do administrador', () => {
  it('aprova o pedido, registra quem analisou e marca o perfil público como verificado', async () => {
    setStatus(DEMO_PROVIDER_ID, 'em-analise')
    await signIn('admin')

    const result = await approveVerification(DEMO_PROVIDER_ID)

    expect(result.verification).toMatchObject({ status: 'verificado', reviewedBy: { name: 'Ana Administradora' } })
  })

  it('CA-03: rejeição exige um motivo com pelo menos 10 caracteres', async () => {
    setStatus(DEMO_PROVIDER_ID, 'em-analise')
    await signIn('admin')

    await expect(rejectVerification(DEMO_PROVIDER_ID, 'curto')).rejects.toThrow(/pelo menos 10 caracteres/)
    expect(verificationOf(DEMO_PROVIDER_ID)?.status).toBe('em-analise')

    await rejectVerification(DEMO_PROVIDER_ID, '  O CPF não confere com o nome informado.  ')
    expect(verificationOf(DEMO_PROVIDER_ID)).toMatchObject({
      status: 'rejeitado',
      rejectionReason: 'O CPF não confere com o nome informado.',
    })
  })

  it('não analisa de novo um pedido que não está em análise', async () => {
    await signIn('admin')
    await expect(approveVerification(DEMO_PROVIDER_ID)).rejects.toThrow(/não está mais em análise/)
  })

  it('CA-06: o prestador não consegue aprovar nem rejeitar o próprio pedido', async () => {
    setStatus(DEMO_PROVIDER_ID, 'em-analise')
    await signIn('provider')

    await expect(approveVerification(DEMO_PROVIDER_ID)).rejects.toBeInstanceOf(AuthorizationError)
    await expect(rejectVerification(DEMO_PROVIDER_ID, 'Motivo qualquer para teste.')).rejects.toBeInstanceOf(
      AuthorizationError,
    )
    await expect(listVerificationRequests('em-analise')).rejects.toBeInstanceOf(AuthorizationError)
  })

  it('CA-06: o status não pode ser alterado pela edição do perfil', async () => {
    await signIn('provider')
    // Simula um formulário adulterado enviando o campo protegido.
    await updateMyProviderAccount({ verification: { status: 'verificado' } } as never)

    expect(verificationOf(DEMO_PROVIDER_ID)?.status).toBe('nao-solicitada')
  })

  it('lista os analisados do mais recente para o mais antigo', async () => {
    await signIn('admin')
    const verified = await listVerificationRequests('verificado')

    const dates = verified.map((request) => request.verification.reviewedAt ?? '')
    expect(dates).toEqual([...dates].sort().reverse())
    expect(verified.length).toBeGreaterThan(0)
  })
})

describe('verificationService: perda do selo (RN-03)', () => {
  it('CA-07: alterar o CPF/CNPJ de um perfil verificado volta o status para não solicitada', async () => {
    setStatus(DEMO_PROVIDER_ID, 'verificado')
    await signIn('provider')

    await updateMyProviderAccount({ document: '529.982.247-25' })

    expect(verificationOf(DEMO_PROVIDER_ID)?.status).toBe('nao-solicitada')
  })

  it('mantém o selo quando só outros dados mudam ou o documento é o mesmo com outra máscara', async () => {
    setStatus(DEMO_PROVIDER_ID, 'verificado')
    const document = readDatabase().providers.find((provider) => provider.id === DEMO_PROVIDER_ID)?.document ?? ''
    await signIn('provider')

    await updateMyProviderAccount({ summary: 'Novo resumo do perfil profissional.', document: document.replace(/\D/g, '') })

    expect(verificationOf(DEMO_PROVIDER_ID)?.status).toBe('verificado')
  })
})
