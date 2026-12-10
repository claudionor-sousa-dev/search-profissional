import { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from '../../components/Layout'
import { LoadingState } from '../../components/LoadingState'
import { ROUTES } from '../../config/app'
import { UserRole } from '../../interfaces/UserInterface'
import { Home } from '../../pages/Home'
import { Login } from '../../pages/Login'
import { NotFound } from '../../pages/NotFound'
import { ProfessionalProfile } from '../../pages/ProfessionalProfile'
import { Search } from '../../pages/Search'
import { GuestRoute } from '../GuestRoute'
import { ProtectedRoute } from '../ProtectedRoute'
import { lazyPage } from '../lazyPage'

// Painéis, cadastro e recuperação de senha ficam em arquivos separados no build:
// só são baixados quando acessados. As páginas públicas continuam no pacote principal.
const AdminCategories = lazyPage(() => import('../../pages/AdminPanel/AdminCategories'), 'AdminCategories')
const AdminDashboard = lazyPage(() => import('../../pages/AdminPanel/AdminDashboard'), 'AdminDashboard')
const AdminPanelLayout = lazyPage(() => import('../../pages/AdminPanel/AdminPanelLayout'), 'AdminPanelLayout')
const AdminProviderDetail = lazyPage(() => import('../../pages/AdminPanel/AdminProviderDetail'), 'AdminProviderDetail')
const AdminProviders = lazyPage(() => import('../../pages/AdminPanel/AdminProviders'), 'AdminProviders')
const AdminSettings = lazyPage(() => import('../../pages/AdminPanel/AdminSettings'), 'AdminSettings')
const AdminSubscriptions = lazyPage(() => import('../../pages/AdminPanel/AdminSubscriptions'), 'AdminSubscriptions')
const AdminUsers = lazyPage(() => import('../../pages/AdminPanel/AdminUsers'), 'AdminUsers')
const AdminVerifications = lazyPage(() => import('../../pages/AdminPanel/AdminVerifications'), 'AdminVerifications')
const Favorites = lazyPage(() => import('../../pages/Favorites'), 'Favorites')
const ForgotPassword = lazyPage(() => import('../../pages/ForgotPassword'), 'ForgotPassword')
const ProviderAvailability = lazyPage(() => import('../../pages/ProviderPanel/ProviderAvailability'), 'ProviderAvailability')
const ProviderGallery = lazyPage(() => import('../../pages/ProviderPanel/ProviderGallery'), 'ProviderGallery')
const ProviderOverview = lazyPage(() => import('../../pages/ProviderPanel/ProviderOverview'), 'ProviderOverview')
const ProviderPanelLayout = lazyPage(() => import('../../pages/ProviderPanel/ProviderPanelLayout'), 'ProviderPanelLayout')
const ProviderPreview = lazyPage(() => import('../../pages/ProviderPanel/ProviderPreview'), 'ProviderPreview')
const ProviderProfileEdit = lazyPage(() => import('../../pages/ProviderPanel/ProviderProfileEdit'), 'ProviderProfileEdit')
const ProviderQuotes = lazyPage(() => import('../../pages/ProviderPanel/ProviderQuotes'), 'ProviderQuotes')
const ProviderReviews = lazyPage(() => import('../../pages/ProviderPanel/ProviderReviews'), 'ProviderReviews')
const ProviderPerformance = lazyPage(() => import('../../pages/ProviderPanel/ProviderPerformance'), 'ProviderPerformance')
const ProviderServices = lazyPage(() => import('../../pages/ProviderPanel/ProviderServices'), 'ProviderServices')
const ProviderSettings = lazyPage(() => import('../../pages/ProviderPanel/ProviderSettings'), 'ProviderSettings')
const ProviderSubscription = lazyPage(() => import('../../pages/ProviderPanel/ProviderSubscription'), 'ProviderSubscription')
const ProviderRegistration = lazyPage(() => import('../../pages/ProviderRegistration'), 'ProviderRegistration')

const PROVIDER_ONLY = [UserRole.Provider] as const
const ADMIN_ONLY = [UserRole.Admin] as const

/** Todas as rotas da aplicação, agrupadas por nível de acesso. */
export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        {/* Site público */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="buscar" element={<Search />} />
          <Route path="favoritos" element={<Favorites />} />
          <Route path="profissional/:slug" element={<ProfessionalProfile />} />
          <Route path="cadastro" element={<ProviderRegistration />} />
          <Route path="*" element={<NotFound />} />
        </Route>
  
        {/* Acesso (somente visitantes) */}
        <Route element={<GuestRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="recuperar-senha" element={<ForgotPassword />} />
        </Route>
  
        {/* Painel do prestador */}
        <Route element={<ProtectedRoute roles={PROVIDER_ONLY} />}>
          <Route path="painel" element={<ProviderPanelLayout />}>
            <Route index element={<ProviderOverview />} />
            <Route path="perfil" element={<ProviderProfileEdit />} />
            <Route path="servicos" element={<ProviderServices />} />
            <Route path="galeria" element={<ProviderGallery />} />
            <Route path="disponibilidade" element={<ProviderAvailability />} />
            <Route path="orcamentos" element={<ProviderQuotes />} />
            <Route path="avaliacoes" element={<ProviderReviews />} />
            <Route path="desempenho" element={<ProviderPerformance />} />
            <Route path="assinatura" element={<ProviderSubscription />} />
            <Route path="configuracoes" element={<ProviderSettings />} />
            <Route path="visualizar" element={<ProviderPreview />} />
            <Route path="*" element={<Navigate to={ROUTES.panel.root} replace />} />
          </Route>
        </Route>
  
        {/* Painel do administrador */}
        <Route element={<ProtectedRoute roles={ADMIN_ONLY} />}>
          <Route path="admin" element={<AdminPanelLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="prestadores" element={<AdminProviders />} />
            <Route path="prestadores/:id" element={<AdminProviderDetail />} />
            <Route path="assinaturas" element={<AdminSubscriptions />} />
            <Route path="verificacoes" element={<AdminVerifications />} />
            <Route path="categorias" element={<AdminCategories />} />
            <Route path="usuarios" element={<AdminUsers />} />
            <Route path="configuracoes" element={<AdminSettings />} />
            <Route path="*" element={<Navigate to={ROUTES.admin.root} replace />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
