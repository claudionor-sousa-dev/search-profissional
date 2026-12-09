import type { ProviderAccount } from '../../interfaces/ProviderAccountInterface'
import type { QuoteDeadline, QuoteRequest, QuoteRequestStatus } from '../../interfaces/QuoteRequestInterface'
import { addDays, daysAgo } from '../../utils/date'

// Todos os nomes, telefones e pedidos abaixo são fictícios.
const CLIENTS = ['Renata Vieira', 'Paulo Henrique', 'Larissa Moura', 'Sérgio Batista', 'Aline Duarte', 'Marcelo Prado', 'Vanessa Rocha', 'Igor Matos']

const NEIGHBORHOODS = ['Centro', 'Vila Mariana', 'Jardim das Flores', 'Parque Industrial', 'Bela Vista', 'Santa Rosa']

const DESCRIPTIONS = [
  'Gostaria de um orçamento para {servico}. Prefiro atendimento no período da manhã.',
  'Preciso de {servico} em um apartamento de dois quartos. Você pode passar para avaliar antes?',
  'Quero saber valor e disponibilidade para {servico}. Tenho fotos do local, se ajudar.',
  'Orçamento para {servico} em uma casa térrea. Pode ser no fim de semana?',
]

interface QuotePlan {
  daysAgo: number
  status: QuoteRequestStatus
  deadline: QuoteDeadline
  /** Horas até a primeira resposta (para respondidas e arquivadas). */
  respondedAfterHours?: number
}

const PLANS: Record<string, QuotePlan[]> = {
  'p-01': [
    { daysAgo: 0.2, status: 'nova', deadline: 'urgente' },
    { daysAgo: 1, status: 'nova', deadline: 'esta-semana' },
    { daysAgo: 3, status: 'respondida', deadline: 'esta-semana', respondedAfterHours: 2 },
    { daysAgo: 9, status: 'respondida', deadline: 'este-mes', respondedAfterHours: 5 },
    { daysAgo: 21, status: 'arquivada', deadline: 'sem-pressa', respondedAfterHours: 20 },
    { daysAgo: 40, status: 'respondida', deadline: 'este-mes', respondedAfterHours: 1 },
  ],
  'p-03': [
    { daysAgo: 2, status: 'respondida', deadline: 'urgente', respondedAfterHours: 1 },
    { daysAgo: 6, status: 'nova', deadline: 'esta-semana' },
  ],
  'p-05': [{ daysAgo: 4, status: 'respondida', deadline: 'este-mes', respondedAfterHours: 8 }],
  'p-08': [{ daysAgo: 12, status: 'nova', deadline: 'sem-pressa' }],
  'p-11': [
    { daysAgo: 1, status: 'nova', deadline: 'urgente' },
    { daysAgo: 15, status: 'respondida', deadline: 'esta-semana', respondedAfterHours: 3 },
  ],
}

/** Solicitações de orçamento iniciais, com datas relativas a `now`. */
export function seedQuoteRequests(providers: readonly ProviderAccount[], now: number): QuoteRequest[] {
  let sequence = 0
  return providers.flatMap((provider) =>
    (PLANS[provider.id] ?? []).map<QuoteRequest>((plan, index) => {
      sequence += 1
      const service = provider.services[index % Math.max(provider.services.length, 1)]
      const serviceName = service?.name ?? 'Serviço geral'
      const createdAt = daysAgo(plan.daysAgo, now)
      return {
        id: `q-${String(sequence).padStart(3, '0')}`,
        providerId: provider.id,
        clientName: CLIENTS[sequence % CLIENTS.length],
        serviceName,
        description: DESCRIPTIONS[sequence % DESCRIPTIONS.length].replace('{servico}', serviceName.toLowerCase()),
        city: provider.location.city,
        neighborhood: NEIGHBORHOODS[sequence % NEIGHBORHOODS.length],
        phone: sequence % 2 === 0 ? `55${provider.phone.slice(2, 4)}30000${String(sequence).padStart(3, '0')}` : '',
        whatsapp: `55${provider.phone.slice(2, 4)}980000${String(sequence).padStart(3, '0')}`,
        deadline: plan.deadline,
        status: plan.status,
        createdAt,
        respondedAt: plan.respondedAfterHours ? addDays(createdAt, plan.respondedAfterHours / 24) : null,
      }
    }),
  )
}
