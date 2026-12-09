import { BrowserRouter } from 'react-router-dom'
import { ToastViewport } from './components/ToastViewport'
import { AppRoutes } from './routes/AppRoutes'

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <ToastViewport />
    </BrowserRouter>
  )
}

export default App
