import { Outlet } from 'react-router-dom'
import { useScrollManagement } from '../../hooks/useScrollManagement'
import { Footer } from '../Footer'
import { Header } from '../Header'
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
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
