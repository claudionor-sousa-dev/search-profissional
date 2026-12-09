import { screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SubscriptionStatus } from '../../interfaces/SubscriptionInterface'
import { readDatabase } from '../../services/mocks/database'
import { getSession } from '../../services/session'
import { createImageFile, renderApp } from '../../test/test-utils'

// O redimensionamento usa canvas e createImageBitmap, que o jsdom não implementa.
vi.mock('../../utils/image', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../utils/image')>()),
  resizeImageToDataUrl: async (file: File) => `data:image/jpeg;base64,${file.name}`,
}))

type User = ReturnType<typeof renderApp>['user']

const PERSONAL = {
  name: 'Maria da Silva',
  cpf: '52998224725',
  email: 'maria.silva@exemplo.com',
  phone: '1134567890',
  whatsapp: '11912345678',
  password: 'senha123',
}

const stepTitle = (name: string) => screen.findByRole('heading', { level: 2, name })
const next = (user: User) => user.click(screen.getByRole('button', { name: 'Avançar' }))

async function fillPersonalStep(user: User, overrides: Partial<typeof PERSONAL> = {}) {
  const data = { ...PERSONAL, ...overrides }
  await user.type(screen.getByLabelText('Nome completo'), data.name)
  await user.type(screen.getByLabelText('CPF'), data.cpf)
  await user.type(screen.getByLabelText('E-mail'), data.email)
  await user.type(screen.getByLabelText('Telefone'), data.phone)
  await user.type(screen.getByLabelText('WhatsApp'), data.whatsapp)
  await user.type(screen.getByLabelText('Senha'), data.password)
  await user.type(screen.getByLabelText('Confirmar senha'), data.password)
}

async function fillProfessionalStep(user: User) {
  await user.click(await screen.findByRole('radio', { name: 'Eletricista' }))
  await user.click(screen.getByRole('button', { name: 'Iluminação' }))
  await user.type(screen.getByLabelText('Descrição profissional'), 'Eletricista há 10 anos, atendo residências e comércios.')
}

async function fillLocationStep(user: User) {
  await user.type(screen.getByLabelText('CEP'), '13010000')
  await user.selectOptions(screen.getByLabelText('Estado'), 'SP')
  await user.type(screen.getByLabelText('Cidade'), 'Campinas')
  await user.click(screen.getByRole('radio', { name: /Somente na minha cidade/ }))
}

/** Percorre as etapas até a revisão. */
async function goToReview(user: User, personal: Partial<typeof PERSONAL> = {}) {
  await stepTitle('Dados do profissional')
  await fillPersonalStep(user, personal)
  await next(user)
  await stepTitle('Informações profissionais')
  await fillProfessionalStep(user)
  await next(user)
  await stepTitle('Localização e atendimento')
  await fillLocationStep(user)
  await next(user)
  await stepTitle('Apresentação do trabalho')
  await next(user)
  await stepTitle('Revisão e conclusão')
}

describe('Cadastro de prestadores', () => {
  let user: User

  beforeEach(() => {
    user = renderApp('/cadastro').user
  })

  describe('etapa de dados do profissional', () => {
    it('não avança sem os campos obrigatórios e mostra o que falta', async () => {
      await stepTitle('Dados do profissional')
      await next(user)

      expect(screen.getByText('Informe seu nome completo.')).toBeInTheDocument()
      expect(screen.getByText('Informe o CPF.')).toBeInTheDocument()
      expect(screen.getByText('Informe seu e-mail.')).toBeInTheDocument()
      expect(screen.getByText('Crie uma senha.')).toBeInTheDocument()
      // Continua na primeira etapa.
      expect(screen.getByRole('heading', { level: 2, name: 'Dados do profissional' })).toBeInTheDocument()
      await waitFor(() => expect(screen.getByLabelText('Nome completo')).toHaveFocus())
    })

    it('valida o e-mail ao sair do campo', async () => {
      await stepTitle('Dados do profissional')
      await user.type(screen.getByLabelText('E-mail'), 'maria@exemplo')
      await user.tab()

      expect(screen.getByText('Informe um e-mail válido, como nome@exemplo.com.')).toBeInTheDocument()
    })

    it('aplica a máscara e valida o CPF', async () => {
      await stepTitle('Dados do profissional')
      const cpf = screen.getByLabelText('CPF')
      await user.type(cpf, '11111111111')
      await user.tab()

      expect(cpf).toHaveValue('111.111.111-11')
      expect(screen.getByText('CPF inválido. Confira os números.')).toBeInTheDocument()
    })

    it('pede CNPJ para empresas e aceita o formato alfanumérico', async () => {
      await stepTitle('Dados do profissional')
      await user.click(screen.getByRole('radio', { name: /Empresa/ }))

      expect(screen.getByLabelText('Nome da empresa')).toBeInTheDocument()
      const cnpj = screen.getByLabelText('CNPJ')
      await user.type(cnpj, '12ABC34501DE35')
      await user.tab()
      expect(cnpj).toHaveValue('12.ABC.345/01DE-35')
      expect(screen.queryByText('CNPJ inválido. Confira os números.')).not.toBeInTheDocument()
    })

    it('valida a força e a confirmação da senha, permitindo exibi-las', async () => {
      await stepTitle('Dados do profissional')
      const password = screen.getByLabelText('Senha')
      await user.type(password, 'abc')
      await user.type(screen.getByLabelText('Confirmar senha'), 'abd')
      await next(user)

      expect(screen.getByText('A senha não atende aos requisitos abaixo.')).toBeInTheDocument()
      expect(screen.getByText('As senhas não coincidem.')).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Mostrar senhas' }))
      expect(password).toHaveAttribute('type', 'text')
      expect(screen.getByLabelText('Confirmar senha')).toHaveAttribute('type', 'text')
    })
  })

  describe('navegação entre etapas', () => {
    it('avança com dados válidos e preserva tudo ao voltar', async () => {
      await stepTitle('Dados do profissional')
      await fillPersonalStep(user)
      await next(user)
      await stepTitle('Informações profissionais')

      await fillProfessionalStep(user)
      await user.click(screen.getByRole('button', { name: 'Voltar' }))

      await stepTitle('Dados do profissional')
      expect(screen.getByLabelText('Nome completo')).toHaveValue(PERSONAL.name)
      expect(screen.getByLabelText('CPF')).toHaveValue('529.982.247-25')
      expect(screen.getByLabelText('Telefone')).toHaveValue('(11) 3456-7890')
      expect(screen.getByLabelText('Senha')).toHaveValue(PERSONAL.password)

      await next(user)
      await stepTitle('Informações profissionais')
      expect(screen.getByRole('radio', { name: 'Eletricista' })).toBeChecked()
      expect(screen.getByRole('button', { name: 'Iluminação' })).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByLabelText('Descrição profissional')).toHaveValue(
        'Eletricista há 10 anos, atendo residências e comércios.',
      )
    })
  })

  describe('etapa de informações profissionais', () => {
    beforeEach(async () => {
      await stepTitle('Dados do profissional')
      await fillPersonalStep(user)
      await next(user)
      await stepTitle('Informações profissionais')
    })

    it('exige categoria, serviço e descrição', async () => {
      await next(user)

      expect(screen.getByText('Escolha a categoria principal do seu serviço.')).toBeInTheDocument()
      expect(screen.getByText('Selecione ou adicione pelo menos um serviço.')).toBeInTheDocument()
      expect(screen.getByText('Descreva seu trabalho para os clientes.')).toBeInTheDocument()
    })

    it('mostra as sugestões da categoria escolhida e permite adicionar e remover serviços', async () => {
      await user.click(await screen.findByRole('radio', { name: 'Encanador' }))
      const suggestion = screen.getByRole('button', { name: 'Desentupimento' })
      expect(suggestion).toHaveAttribute('aria-pressed', 'false')

      await user.click(suggestion)
      expect(suggestion).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByText('1/12')).toBeInTheDocument()

      await user.type(screen.getByLabelText('Adicionar outro serviço'), 'Troca de torneira{Enter}')
      expect(screen.getByText('Troca de torneira')).toBeInTheDocument()
      expect(screen.getByText('2/12')).toBeInTheDocument()

      await user.type(screen.getByLabelText('Adicionar outro serviço'), 'troca de torneira{Enter}')
      expect(screen.getByText('“troca de torneira” já está na lista.')).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Remover Troca de torneira' }))
      expect(screen.queryByText('Troca de torneira')).not.toBeInTheDocument()
      await user.click(suggestion)
      expect(screen.getByText('0/12')).toBeInTheDocument()
    })
  })

  describe('etapa de fotos', () => {
    beforeEach(async () => {
      await stepTitle('Dados do profissional')
      await fillPersonalStep(user)
      await next(user)
      await stepTitle('Informações profissionais')
      await fillProfessionalStep(user)
      await next(user)
      await stepTitle('Localização e atendimento')
      await fillLocationStep(user)
      await next(user)
      await stepTitle('Apresentação do trabalho')
    })

    it('é opcional', async () => {
      await next(user)
      expect(await stepTitle('Revisão e conclusão')).toBeInTheDocument()
    })

    it('seleciona e remove a foto de perfil', async () => {
      await user.upload(screen.getByLabelText('Foto de perfil ou logotipo (opcional)'), createImageFile('rosto.png', { type: 'image/png' }))

      expect(screen.getByRole('img', { name: 'Pré-visualização da foto de perfil' })).toBeInTheDocument()
      expect(screen.getByText('rosto.png')).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Remover' }))
      expect(screen.queryByRole('img', { name: 'Pré-visualização da foto de perfil' })).not.toBeInTheDocument()
    })

    it('adiciona várias fotos à galeria e remove uma delas', async () => {
      await user.upload(screen.getByLabelText('Galeria de trabalhos (opcional)'), [
        createImageFile('obra-1.jpg'),
        createImageFile('obra-2.jpg'),
      ])

      const gallery = screen.getByRole('list', { name: 'Fotos selecionadas' })
      expect(within(gallery).getAllByRole('img')).toHaveLength(2)
      expect(screen.getByText('2/10')).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Remover foto 1' }))
      expect(within(gallery).getAllByRole('img')).toHaveLength(1)
      expect(screen.getByRole('img', { name: 'Foto 1: obra-2.jpg' })).toBeInTheDocument()
    })
  })

  describe('conclusão', () => {
    it('mostra a revisão e permite voltar para editar uma etapa', async () => {
      await goToReview(user)

      const personal = screen.getByRole('region', { name: 'Dados do profissional' })
      expect(within(personal).getByText(PERSONAL.name)).toBeInTheDocument()
      expect(within(personal).getByText('(11) 91234-5678')).toBeInTheDocument()
      expect(screen.getByText('Iluminação')).toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: /Editar\s*localização e atendimento/ }))
      expect(await stepTitle('Localização e atendimento')).toBeInTheDocument()
      expect(screen.getByLabelText('Cidade')).toHaveValue('Campinas')
    })

    it('exige o aceite dos termos para finalizar', async () => {
      await goToReview(user)
      await user.click(screen.getByRole('button', { name: 'Finalizar cadastro' }))

      expect(screen.getByText('Para finalizar, aceite os termos de uso e a política de privacidade.')).toBeInTheDocument()
      expect(screen.queryByText('Perfil criado com sucesso!')).not.toBeInTheDocument()
    })

    it('cria a conta com perfil inativo, sem iniciar o período gratuito, e já entra nela', async () => {
      await stepTitle('Dados do profissional')
      await fillPersonalStep(user)
      await next(user)
      await stepTitle('Informações profissionais')
      await fillProfessionalStep(user)
      await next(user)
      await stepTitle('Localização e atendimento')
      await fillLocationStep(user)
      await next(user)
      await stepTitle('Apresentação do trabalho')
      await user.upload(screen.getByLabelText('Galeria de trabalhos (opcional)'), createImageFile('obra.jpg'))
      await next(user)
      await stepTitle('Revisão e conclusão')

      await user.click(screen.getByRole('checkbox', { name: /Li e aceito/ }))
      await user.click(screen.getByRole('button', { name: 'Finalizar cadastro' }))

      expect(await screen.findByRole('heading', { name: 'Perfil criado com sucesso!' })).toBeInTheDocument()
      expect(await screen.findByRole('link', { name: 'Acessar meu painel' })).toHaveAttribute('href', '/painel')

      const db = readDatabase()
      const provider = db.providers.find((item) => item.email === PERSONAL.email)
      expect(provider).toMatchObject({
        name: PERSONAL.name,
        document: '529.982.247-25',
        categoryId: 'cat-eletricista',
        services: [{ name: 'Iluminação', description: '' }],
        location: { city: 'Campinas', state: 'SP' },
        active: false,
      })
      expect(provider?.gallery).toHaveLength(1)
      expect(db.subscriptions.find((item) => item.providerId === provider?.id)).toMatchObject({
        status: SubscriptionStatus.NotStarted,
        trialStartedAt: null,
      })
      // A senha nunca é guardada em texto puro.
      expect(db.users.find((item) => item.email === PERSONAL.email)?.passwordHash).not.toBe(PERSONAL.password)
      expect(getSession()?.user.email).toBe(PERSONAL.email)
    })

    it('informa quando o e-mail já está em uso', async () => {
      await goToReview(user, { email: 'prestador@teste.com' })
      await user.click(screen.getByRole('checkbox', { name: /Li e aceito/ }))
      await user.click(screen.getByRole('button', { name: 'Finalizar cadastro' }))

      expect(await screen.findByRole('alert')).toHaveTextContent('Este e-mail já está em uso por outra conta.')
      expect(screen.getByRole('button', { name: 'Finalizar cadastro' })).toBeEnabled()
    })
  })
})
