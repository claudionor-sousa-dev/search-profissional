import type { AssistantIntentId } from '../../interfaces/AssistantInterface'
import type { Category } from '../../interfaces/CategoryInterface'
import { normalizeText } from '../../utils/text'

/**
 * Reconhecimento de intenções por palavras-chave (sem IA externa).
 * Cada padrão soma pontos à intenção; vence a de maior pontuação, desde que
 * atinja o mínimo. Os textos são comparados sem acentos e em minúsculas.
 */

type ScoredIntent = Exclude<AssistantIntentId, 'fallback'>

interface IntentPattern {
  pattern: RegExp
  weight: number
}

const MIN_SCORE = 2

const INTENT_PATTERNS: Record<ScoredIntent, IntentPattern[]> = {
  register: [
    { pattern: /\bcadastr/, weight: 2 },
    { pattern: /\bdivulg/, weight: 3 },
    { pattern: /\banunci/, weight: 3 },
    { pattern: /\bme inscrev|\binscricao/, weight: 2 },
    { pattern: /\bcriar (uma |minha )?(conta|perfil)/, weight: 3 },
    { pattern: /\bsou (um |uma )?(profissional|prestador|autonomo|empresa)/, weight: 3 },
    { pattern: /\b(oferecer|ofereco|prestar|presto) (meus |os )?servicos?/, weight: 2 },
    { pattern: /\b(entro|entrar|participo|participar|faco parte).*\b(como|sendo) (um |uma )?(profissional|prestador)/, weight: 4 },
    { pattern: /\b(conseguir|receber|atrair|ter) (mais )?clientes/, weight: 2 },
  ],
  login: [
    { pattern: /\blogin\b|\blogar\b|\bfazer o login/, weight: 3 },
    { pattern: /\bentrar\b|\bentro\b/, weight: 2 },
    { pattern: /\bja (tenho|possuo|fiz) (uma |o |meu )?(conta|cadastro)/, weight: 4 },
    { pattern: /\b(acessar|acesso|entrar n)a? ?minha conta/, weight: 3 },
    { pattern: /\bminha conta\b/, weight: 1 },
  ],
  forgotPassword: [
    { pattern: /\b(esqueci|perdi|recuperar|redefinir|trocar|alterar|mudar).{0,20}\bsenha/, weight: 5 },
    { pattern: /\bsenha\b.{0,25}\b(esqueci|nao lembro|perdi|errada)/, weight: 5 },
  ],
  search: [
    { pattern: /\bcontrat/, weight: 3 },
    { pattern: /\b(encontr|procur|pesquis|busc)/, weight: 2 },
    { pattern: /\bpreciso (de |do |da )?(um|uma|alguem)\b|\bpreciso de\b/, weight: 2 },
    { pattern: /\bquero (um|uma)\b/, weight: 1 },
    { pattern: /\bprofissiona(l|is)\b/, weight: 1 },
    { pattern: /\bquem (faz|conserta|instala|arruma|resolve)/, weight: 2 },
    { pattern: /\bperto de mim\b|\bna minha (cidade|regiao)/, weight: 2 },
  ],
  categories: [
    { pattern: /\bcategoria/, weight: 3 },
    { pattern: /\b(quais|que|tipos? de) (sao os )?servicos (tem|existem|oferec|voces|a plataforma|disponiveis)/, weight: 3 },
    { pattern: /\b(quais|que) (profissionais|servicos) (tem|existem|voces tem)/, weight: 3 },
  ],
  subscription: [
    { pattern: /\bquanto (custa|e|fica|pago)\b/, weight: 3 },
    { pattern: /\bprecos?\b|\bvalor(es)?\b|\bcusto\b|\bcusta\b/, weight: 3 },
    { pattern: /\bgratuit|\bgratis\b|\bde graca\b/, weight: 2 },
    { pattern: /\bplanos?\b|\bassinatura|\bassinar\b|\bmensalidade|\bmensal\b/, weight: 3 },
    { pattern: /\bpag(ar|o|amento)\b|\bcobr(a|am|anca)\b/, weight: 2 },
  ],
  trial: [
    { pattern: /\bperiodo (gratuito|de teste|gratis)/, weight: 4 },
    { pattern: /\b(teste|dias) gratis\b|\b(3|tres) dias\b|\btrial\b|\bperiodo de experiencia/, weight: 4 },
    { pattern: /\bquando (comeca|inicia|termina|acaba)/, weight: 1 },
  ],
  manageProfile: [
    {
      pattern:
        /\b(alter|edit|mud|atualiz|troc|corrig|gerenci)\w*\b.*\b(dados|perfil|fotos?|servicos?|telefone|whatsapp|endereco|cidade|descricao|informacoes|cadastro|categoria)/,
      weight: 4,
    },
    { pattern: /\b(adicion|coloc|envi|sub|inclu|remov|exclu|apag|tir)\w*\b.*\bfotos?\b/, weight: 4 },
    { pattern: /\b(adicion|inclu|remov|exclu|cadastr)\w*\b.*\b(novo |novos |um |meus )?servicos?\b/, weight: 3 },
    { pattern: /\bgaleria\b/, weight: 3 },
    { pattern: /\bmeu (perfil|painel)\b|\bpainel\b/, weight: 2 },
    { pattern: /\b(desativar|ativar|ocultar|pausar|esconder).{0,20}\bperfil/, weight: 4 },
  ],
  contactProfessional: [
    { pattern: /\b(fal(o|ar)|contat|convers|cham(o|ar)|lig(o|ar)|mand(o|ar) mensagem)\w*.{0,30}\b(profissional|prestador|ele|ela)/, weight: 4 },
    { pattern: /\bwhats(app)?\b|\bzap\b/, weight: 2 },
    { pattern: /\btelefone d(o|a|e)\b/, weight: 3 },
  ],
  howItWorks: [
    { pattern: /\bcomo funciona\b/, weight: 2 },
    { pattern: /\bo que e (a |o |essa |esse )?(achei|plataforma|site)/, weight: 3 },
    { pattern: /\bsobre (a |o )?(plataforma|achei|site)/, weight: 3 },
    { pattern: /\bo que (voce|vc|o assistente|o robo) (faz|sabe)|\bme ajud|\bajuda\b/, weight: 2 },
  ],
  greeting: [{ pattern: /^(oi+|ola|ei|e ai|opa|bom dia|boa tarde|boa noite|hey|hello|salve)\b/, weight: 2 }],
  thanks: [{ pattern: /\b(obrigad|valeu|agradec|brigad|muito bom|perfeito)/, weight: 2 }],
}

// Em caso de empate, vence a que aparece primeiro (saudações e agradecimentos por último).
const PRIORITY: ScoredIntent[] = [
  'forgotPassword',
  'manageProfile',
  'trial',
  'subscription',
  'register',
  'login',
  'contactProfessional',
  'categories',
  'search',
  'howItWorks',
  'thanks',
  'greeting',
]

const STOP_WORDS = new Set(['de', 'do', 'da', 'e', 'servicos', 'servico', 'outros', 'tecnico', 'tecnica'])

// Palavras que lembram categorias, mas não são pedidos de serviço ("assistente" ≠ "assistência").
const IGNORED_WORDS = /^(assistent|assistir)/

/** Radicais do nome da categoria ("Eletricista" → "eletric", que também reconhece "elétrica"; "Pintor" → "pint"). */
function categoryStems(category: Category): string[] {
  return normalizeText(category.name)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 4 && !STOP_WORDS.has(word))
    .map((word) => word.slice(0, Math.max(4, word.length - 4)))
}

/** Categoria citada na pergunta, se houver (ex.: "preciso de um eletricista"). */
export function findMentionedCategory(text: string, categories: Category[]): Category | null {
  const words = normalizeText(text)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 4 && !IGNORED_WORDS.test(word))
  return (
    categories.find((category) =>
      categoryStems(category).some((stem) => words.some((word) => word.startsWith(stem))),
    ) ?? null
  )
}

export interface DetectedIntent {
  intent: AssistantIntentId
  category: Category | null
}

export function detectIntent(text: string, categories: Category[]): DetectedIntent {
  const normalized = normalizeText(text)
  const category = findMentionedCategory(normalized, categories)

  const scores = new Map<ScoredIntent, number>()
  for (const intent of PRIORITY) {
    const score = INTENT_PATTERNS[intent].reduce(
      (total, { pattern, weight }) => (pattern.test(normalized) ? total + weight : total),
      0,
    )
    scores.set(intent, score)
  }
  // Citar uma categoria indica que o visitante procura esse tipo de profissional.
  if (category) scores.set('search', (scores.get('search') ?? 0) + 2)

  let best: ScoredIntent | null = null
  for (const intent of PRIORITY) {
    const score = scores.get(intent) ?? 0
    if (score >= MIN_SCORE && (best === null || score > (scores.get(best) ?? 0))) best = intent
  }
  return { intent: best ?? 'fallback', category }
}
