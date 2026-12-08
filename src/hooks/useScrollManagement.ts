import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Rola para o topo ao trocar de página e para a âncora quando há hash na URL. */
export function useScrollManagement() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const frame = requestAnimationFrame(() => {
        document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' })
      })
      return () => cancelAnimationFrame(frame)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
}
