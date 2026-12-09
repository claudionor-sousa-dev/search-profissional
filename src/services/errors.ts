/** Erro de regra de negócio com mensagem pronta para exibir ao usuário. */
export class ServiceError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ServiceError'
  }
}

/** Usuário sem sessão ou sem permissão para a operação. */
export class AuthorizationError extends ServiceError {
  constructor(message = 'Você não tem permissão para realizar esta ação.') {
    super(message)
    this.name = 'AuthorizationError'
  }
}

/** Mensagem amigável para qualquer erro capturado. */
export function getErrorMessage(error: unknown, fallback = 'Algo deu errado. Tente novamente.'): string {
  return error instanceof ServiceError ? error.message : fallback
}
