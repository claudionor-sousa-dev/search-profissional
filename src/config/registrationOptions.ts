import type { IconName } from '../components/Icon'
import type { RegistrationCategory, SelectOption, ServiceCoverage } from '../interfaces/ProviderRegistrationInterface'

export const REGISTRATION_STEPS = [
  { title: 'Dados do profissional', shortTitle: 'Dados' },
  { title: 'Informações profissionais', shortTitle: 'Profissional' },
  { title: 'Localização e atendimento', shortTitle: 'Localização' },
  { title: 'Apresentação do trabalho', shortTitle: 'Fotos' },
  { title: 'Revisão e conclusão', shortTitle: 'Revisão' },
] as const

export const REGISTRATION_CATEGORIES: RegistrationCategory[] = [
  {
    id: 'construcao',
    name: 'Construção e reformas',
    icon: 'brick',
    suggestedServices: ['Pedreiro', 'Pintura', 'Azulejista', 'Gesso e drywall', 'Reformas em geral', 'Telhados'],
  },
  {
    id: 'eletrica',
    name: 'Elétrica',
    icon: 'bolt',
    suggestedServices: ['Instalações elétricas', 'Troca de quadro', 'Iluminação', 'Chuveiros e tomadas', 'Laudo elétrico'],
  },
  {
    id: 'hidraulica',
    name: 'Encanamento e hidráulica',
    icon: 'droplet',
    suggestedServices: ['Desentupimento', 'Caça-vazamentos', 'Instalação de louças', 'Aquecedores', 'Caixa d’água'],
  },
  {
    id: 'serralheria',
    name: 'Serralheria',
    icon: 'gate',
    suggestedServices: ['Montagem de portões', 'Automação de portões', 'Grades e guarda-corpos', 'Estruturas metálicas'],
  },
  {
    id: 'jardinagem',
    name: 'Jardinagem',
    icon: 'leaf',
    suggestedServices: ['Corte de grama', 'Poda de árvores', 'Paisagismo', 'Irrigação', 'Limpeza de terreno'],
  },
  {
    id: 'limpeza',
    name: 'Limpeza',
    icon: 'sparkles',
    suggestedServices: ['Limpeza residencial', 'Limpeza pós-obra', 'Limpeza de estofados', 'Limpeza comercial'],
  },
  {
    id: 'mecanica',
    name: 'Mecânica',
    icon: 'wrench',
    suggestedServices: ['Mecânica geral', 'Freios e suspensão', 'Injeção eletrônica', 'Troca de óleo', 'Mecânico a domicílio'],
  },
  {
    id: 'tecnologia',
    name: 'Tecnologia',
    icon: 'monitor',
    suggestedServices: ['Criação de sites', 'Suporte de TI', 'Redes e Wi-Fi', 'Câmeras de segurança'],
  },
  {
    id: 'assistencia',
    name: 'Assistência técnica',
    icon: 'cpu',
    suggestedServices: ['Ar-condicionado', 'Eletrodomésticos', 'Celulares', 'Computadores e notebooks'],
  },
  { id: 'outros', name: 'Outros', icon: 'briefcase', suggestedServices: [] },
]

export const EXPERIENCE_OPTIONS: SelectOption[] = [
  { value: 'menos-1', label: 'Menos de 1 ano' },
  { value: '1-3', label: '1 a 3 anos' },
  { value: '3-5', label: '3 a 5 anos' },
  { value: '5-10', label: '5 a 10 anos' },
  { value: 'mais-10', label: 'Mais de 10 anos' },
]

export const COVERAGE_OPTIONS: { value: ServiceCoverage; label: string; description: string; icon: IconName }[] = [
  { value: 'cidade', label: 'Somente na minha cidade', description: 'Atendo apenas dentro da cidade informada.', icon: 'mapPin' },
  { value: 'cidade-regiao', label: 'Na minha cidade e região', description: 'Também atendo cidades vizinhas.', icon: 'map' },
  { value: 'estado', label: 'Em todo o estado', description: 'Me desloco para qualquer cidade do estado.', icon: 'globe' },
  { value: 'remoto', label: 'Atendimento remoto', description: 'Presto o serviço a distância.', icon: 'monitor' },
]

export const BRAZILIAN_STATES: SelectOption[] = [
  ['AC', 'Acre'], ['AL', 'Alagoas'], ['AP', 'Amapá'], ['AM', 'Amazonas'], ['BA', 'Bahia'],
  ['CE', 'Ceará'], ['DF', 'Distrito Federal'], ['ES', 'Espírito Santo'], ['GO', 'Goiás'],
  ['MA', 'Maranhão'], ['MT', 'Mato Grosso'], ['MS', 'Mato Grosso do Sul'], ['MG', 'Minas Gerais'],
  ['PA', 'Pará'], ['PB', 'Paraíba'], ['PR', 'Paraná'], ['PE', 'Pernambuco'], ['PI', 'Piauí'],
  ['RJ', 'Rio de Janeiro'], ['RN', 'Rio Grande do Norte'], ['RS', 'Rio Grande do Sul'],
  ['RO', 'Rondônia'], ['RR', 'Roraima'], ['SC', 'Santa Catarina'], ['SP', 'São Paulo'],
  ['SE', 'Sergipe'], ['TO', 'Tocantins'],
].map(([value, label]) => ({ value, label: `${label} (${value})` }))

/** Limites do upload de imagens. */
export const IMAGE_RULES = {
  acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  maxSizeMb: 5,
  maxGalleryImages: 10,
} as const

export const MAX_SERVICES = 12
export const DESCRIPTION_LIMITS = { min: 30, max: 600 } as const
