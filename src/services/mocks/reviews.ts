import type { ProviderAccount } from '../../interfaces/ProviderAccountInterface'
import type { Review, ReviewRating } from '../../interfaces/ReviewInterface'
import { daysAgo } from '../../utils/date'

// Todos os nomes e comentários abaixo são fictícios.
const AUTHORS = [
  'Mariana S.',
  'Rafael T.',
  'Juliana P.',
  'Eduardo M.',
  'Patrícia L.',
  'Gustavo R.',
  'Fernanda A.',
  'Lucas B.',
  'Camila F.',
  'André C.',
  'Beatriz N.',
  'Thiago O.',
]

const COMMENTS: Record<ReviewRating, string[]> = {
  5: [
    'Serviço impecável. Chegou no horário combinado, explicou tudo e deixou o local limpo.',
    'Muito profissional e atencioso. O orçamento foi justo e o resultado ficou excelente.',
    'Resolveu um problema que outros dois não conseguiram. Recomendo sem pensar duas vezes.',
    'Atendimento rápido e caprichoso. Já combinei o próximo serviço.',
  ],
  4: [
    'Bom trabalho e preço justo. Só atrasou um pouco para começar, mas avisou antes.',
    'Ficou muito bom. Faltou apenas um acabamento pequeno, que ele voltou para ajustar.',
    'Profissional educado e organizado. O prazo se estendeu um dia, mas valeu a pena.',
  ],
  3: [
    'O serviço ficou razoável. Precisei pedir alguns ajustes, mas foram feitos.',
    'Resolveu o problema, mas a comunicação poderia ser mais clara sobre o valor final.',
  ],
  2: [
    'Demorou bastante para responder e o serviço levou mais tempo que o combinado.',
    'O resultado não ficou como o combinado e precisei insistir para resolver.',
  ],
  1: [
    'Não compareceu no dia marcado e só avisou depois. Tive que procurar outro profissional.',
  ],
}

interface ReviewPlan {
  rating: ReviewRating
  daysAgo: number
  /** Resposta do prestador, publicada alguns dias depois. */
  reply?: string
}

/**
 * Avaliações de cada prestador fictício. Alguns perfis ficam sem avaliações
 * (cadastros recentes) para demonstrar o estado vazio.
 */
const PLANS: Record<string, ReviewPlan[]> = {
  'p-01': [
    { rating: 5, daysAgo: 3 },
    { rating: 4, daysAgo: 12 },
    { rating: 2, daysAgo: 20 },
    { rating: 5, daysAgo: 34, reply: 'Obrigado pela confiança! Qualquer coisa é só chamar.' },
    { rating: 3, daysAgo: 51 },
    { rating: 5, daysAgo: 77 },
    { rating: 5, daysAgo: 98 },
    { rating: 4, daysAgo: 140 },
  ],
  'p-02': [
    { rating: 5, daysAgo: 9 },
    { rating: 4, daysAgo: 40 },
    { rating: 5, daysAgo: 95, reply: 'Agradecemos a avaliação! Foi um prazer atender sua loja.' },
  ],
  'p-03': [
    { rating: 5, daysAgo: 2 },
    { rating: 5, daysAgo: 15 },
    { rating: 4, daysAgo: 29 },
    { rating: 5, daysAgo: 60 },
    { rating: 1, daysAgo: 88, reply: 'Pedimos desculpas pelo ocorrido. Tivemos um problema com o veículo e entramos em contato para remarcar.' },
    { rating: 5, daysAgo: 120 },
  ],
  'p-04': [
    { rating: 4, daysAgo: 18 },
    { rating: 3, daysAgo: 66 },
  ],
  'p-05': [
    { rating: 5, daysAgo: 6 },
    { rating: 5, daysAgo: 25 },
    { rating: 4, daysAgo: 47 },
    { rating: 5, daysAgo: 82 },
    { rating: 2, daysAgo: 101, reply: 'Sentimos muito pelo atraso. Revisamos o cronograma da equipe para que isso não se repita.' },
  ],
  'p-06': [
    { rating: 5, daysAgo: 30 },
    { rating: 4, daysAgo: 74 },
  ],
  'p-07': [
    { rating: 4, daysAgo: 90 },
    { rating: 5, daysAgo: 130 },
  ],
  'p-08': [
    { rating: 5, daysAgo: 11 },
    { rating: 5, daysAgo: 38 },
    { rating: 4, daysAgo: 59 },
    { rating: 3, daysAgo: 86 },
  ],
  'p-09': [
    { rating: 5, daysAgo: 5 },
    { rating: 4, daysAgo: 21 },
    { rating: 5, daysAgo: 49, reply: 'Obrigado! O motor tem garantia de um ano, qualquer coisa nos chame.' },
  ],
  'p-10': [{ rating: 3, daysAgo: 45 }],
  'p-11': [
    { rating: 5, daysAgo: 4 },
    { rating: 5, daysAgo: 19 },
    { rating: 4, daysAgo: 33 },
    { rating: 2, daysAgo: 57 },
    { rating: 5, daysAgo: 78 },
  ],
  'p-12': [
    { rating: 4, daysAgo: 14 },
    { rating: 5, daysAgo: 27 },
  ],
  'p-13': [],
  'p-14': [{ rating: 5, daysAgo: 9 }],
  'p-15': [
    { rating: 4, daysAgo: 3 },
    { rating: 5, daysAgo: 5 },
  ],
  'p-16': [],
}

/** Avaliações iniciais da simulação, com datas relativas a `now`. */
export function seedReviews(providers: readonly ProviderAccount[], now: number): Review[] {
  let sequence = 0
  return providers.flatMap((provider) =>
    (PLANS[provider.id] ?? []).map<Review>((plan, index) => {
      sequence += 1
      const comments = COMMENTS[plan.rating]
      const service = provider.services.length > 0 ? provider.services[index % provider.services.length] : undefined
      return {
        id: `r-${String(sequence).padStart(3, '0')}`,
        providerId: provider.id,
        authorName: AUTHORS[(sequence * 5) % AUTHORS.length],
        rating: plan.rating,
        comment: comments[sequence % comments.length],
        serviceName: service?.name,
        createdAt: daysAgo(plan.daysAgo, now),
        reply: plan.reply ? { text: plan.reply, createdAt: daysAgo(Math.max(plan.daysAgo - 2, 0), now) } : null,
      }
    }),
  )
}
