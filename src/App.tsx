import { BrowserRouter } from 'react-router-dom'
import { AssistantRobot } from './components/AssistantRobot'
import { ToastViewport } from './components/ToastViewport'
import { AppRoutes } from './routes/AppRoutes'

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <AssistantRobot />
      <ToastViewport />
    </BrowserRouter>
  )
}

export default App
