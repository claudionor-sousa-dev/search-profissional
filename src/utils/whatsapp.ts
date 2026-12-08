import { APP_NAME } from '../config/app'
import type { Professional } from '../interfaces/ProfessionalInterface'

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

/** Link de WhatsApp com mensagem inicial pronta para pedir orçamento. */
export function buildProfessionalWhatsAppUrl(professional: Professional): string {
  return buildWhatsAppUrl(
    professional.whatsapp,
    `Olá, ${professional.name}! Encontrei seu perfil no ${APP_NAME} e gostaria de solicitar um orçamento.`,
  )
}
