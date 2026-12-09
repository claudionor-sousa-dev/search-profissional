import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { useScrollManagement } from '../../hooks/useScrollManagement'
import { Footer } from '../Footer'
import { Header } from '../Header'
import { LoadingState } from '../LoadingState'
import styles from './Layout.module.scss'

export function Layout() {
  useScrollManagement()

  return (
    <>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1} className={styles.main}>
        {/* Páginas carregadas sob demanda mostram o indicador sem esconder o cabeçalho. */}
        <Suspense fallback={<LoadingState />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
