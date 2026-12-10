export const APP_NAME = 'Achei'

export const ROUTES = {
  home: '/',
  search: '/buscar',
  favorites: '/favoritos',
  professional: (slug: string) => `/profissional/${slug}`,
  forProfessionals: '/#para-profissionais',
  categories: '/#categorias',
  register: '/cadastro',
  login: '/login',
  forgotPassword: '/recuperar-senha',
  /** Painel do prestador. */
  panel: {
    root: '/painel',
    profile: '/painel/perfil',
    services: '/painel/servicos',
    gallery: '/painel/galeria',
    availability: '/painel/disponibilidade',
    quotes: '/painel/orcamentos',
    reviews: '/painel/avaliacoes',
    performance: '/painel/desempenho',
    subscription: '/painel/assinatura',
    settings: '/painel/configuracoes',
    preview: '/painel/visualizar',
  },
  /** Painel do administrador. */
  admin: {
    root: '/admin',
    providers: '/admin/prestadores',
    provider: (id: string) => `/admin/prestadores/${id}`,
    subscriptions: '/admin/assinaturas',
    verifications: '/admin/verificacoes',
    categories: '/admin/categorias',
    users: '/admin/usuarios',
    settings: '/admin/configuracoes',
  },
} as const
