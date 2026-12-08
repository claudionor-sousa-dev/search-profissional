export const APP_NAME = 'Achei'

export const ROUTES = {
  home: '/',
  search: '/buscar',
  professional: (slug: string) => `/profissional/${slug}`,
  forProfessionals: '/#para-profissionais',
  categories: '/#categorias',
  register: '/cadastro',
} as const
