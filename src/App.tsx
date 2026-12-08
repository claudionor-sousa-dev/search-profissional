import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProfessionalProfile } from './pages/ProfessionalProfile'
import { ProviderRegistration } from './pages/ProviderRegistration'
import { Search } from './pages/Search'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="buscar" element={<Search />} />
          <Route path="profissional/:slug" element={<ProfessionalProfile />} />
          <Route path="cadastro" element={<ProviderRegistration />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
