import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from '../../components/Layout'
import { ROUTES } from '../../config/app'
import { UserRole } from '../../interfaces/UserInterface'
import { AdminCategories } from '../../pages/AdminPanel/AdminCategories'
import { AdminDashboard } from '../../pages/AdminPanel/AdminDashboard'
import { AdminPanelLayout } from '../../pages/AdminPanel/AdminPanelLayout'
import { AdminProviderDetail } from '../../pages/AdminPanel/AdminProviderDetail'
import { AdminProviders } from '../../pages/AdminPanel/AdminProviders'
import { AdminSettings } from '../../pages/AdminPanel/AdminSettings'
import { AdminUsers } from '../../pages/AdminPanel/AdminUsers'
import { ForgotPassword } from '../../pages/ForgotPassword'
import { Home } from '../../pages/Home'
import { Login } from '../../pages/Login'
import { NotFound } from '../../pages/NotFound'
import { ProfessionalProfile } from '../../pages/ProfessionalProfile'
import { ProviderGallery } from '../../pages/ProviderPanel/ProviderGallery'
import { ProviderOverview } from '../../pages/ProviderPanel/ProviderOverview'
import { ProviderPanelLayout } from '../../pages/ProviderPanel/ProviderPanelLayout'
import { ProviderPreview } from '../../pages/ProviderPanel/ProviderPreview'
import { ProviderProfileEdit } from '../../pages/ProviderPanel/ProviderProfileEdit'
import { ProviderServices } from '../../pages/ProviderPanel/ProviderServices'
import { ProviderSettings } from '../../pages/ProviderPanel/ProviderSettings'
import { ProviderRegistration } from '../../pages/ProviderRegistration'
import { Search } from '../../pages/Search'
import { GuestRoute } from '../GuestRoute'
import { ProtectedRoute } from '../ProtectedRoute'

const PROVIDER_ONLY = [UserRole.Provider] as const
const ADMIN_ONLY = [UserRole.Admin] as const

/** Todas as rotas da aplicação, agrupadas por nível de acesso. */
export function AppRoutes() {
  return (
    <Routes>
      {/* Site público */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="buscar" element={<Search />} />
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
          <Route path="categorias" element={<AdminCategories />} />
          <Route path="usuarios" element={<AdminUsers />} />
          <Route path="configuracoes" element={<AdminSettings />} />
          <Route path="*" element={<Navigate to={ROUTES.admin.root} replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
