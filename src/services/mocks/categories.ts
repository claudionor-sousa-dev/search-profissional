import type { Category } from '../../interfaces/CategoryInterface'

export const categoriesMock: Category[] = [
  {
    id: 'cat-eletricista',
    slug: 'eletricista',
    name: 'Eletricista',
    description: 'Instalações, reparos e quadros de energia',
    icon: 'bolt',
  },
  {
    id: 'cat-encanador',
    slug: 'encanador',
    name: 'Encanador',
    description: 'Vazamentos, desentupimento e hidráulica',
    icon: 'droplet',
  },
  {
    id: 'cat-pedreiro',
    slug: 'pedreiro',
    name: 'Pedreiro',
    description: 'Obras, reformas e acabamentos',
    icon: 'brick',
  },
  {
    id: 'cat-pintor',
    slug: 'pintor',
    name: 'Pintor',
    description: 'Pintura residencial, comercial e texturas',
    icon: 'paintRoller',
  },
  {
    id: 'cat-montador-de-portao',
    slug: 'montador-de-portao',
    name: 'Montador de portão',
    description: 'Portões, motores e automação',
    icon: 'gate',
  },
  {
    id: 'cat-ar-condicionado',
    slug: 'ar-condicionado',
    name: 'Técnico de ar-condicionado',
    description: 'Instalação, limpeza e manutenção',
    icon: 'snowflake',
  },
  {
    id: 'cat-jardineiro',
    slug: 'jardineiro',
    name: 'Jardineiro',
    description: 'Paisagismo, poda e manutenção de jardins',
    icon: 'leaf',
  },
  {
    id: 'cat-mecanico',
    slug: 'mecanico',
    name: 'Mecânico',
    description: 'Manutenção automotiva e revisões',
    icon: 'wrench',
  },
]
