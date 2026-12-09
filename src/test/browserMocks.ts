/**
 * Substitutos mínimos para APIs do navegador que o jsdom não implementa.
 * Só são instalados quando a API não existe, para não mascarar implementações reais.
 */

export function createMediaQueryList(query: string, matches = false): MediaQueryList {
  return {
    matches,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }
}

let objectUrlCount = 0

export function installBrowserMocks() {
  if (!window.matchMedia) {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: (query: string) => createMediaQueryList(query),
    })
  }

  // O jsdom define window.scrollTo apenas para registrar "não implementado" no console.
  Object.defineProperty(window, 'scrollTo', { writable: true, configurable: true, value: () => undefined })

  Element.prototype.scrollIntoView ??= () => undefined
  Element.prototype.scrollTo ??= () => undefined
  Element.prototype.setPointerCapture ??= () => undefined
  Element.prototype.releasePointerCapture ??= () => undefined
  Element.prototype.hasPointerCapture ??= () => false

  // <dialog> nativo: o jsdom não implementa showModal/close.
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }

  // Pré-visualização das imagens escolhidas no cadastro.
  URL.createObjectURL ??= () => `blob:teste/${++objectUrlCount}`
  URL.revokeObjectURL ??= () => undefined
}
