interface ResizeOptions {
  /** Maior dimensão (largura ou altura) da imagem final, em pixels. */
  maxSize: number
  /** Qualidade JPEG, de 0 a 1. */
  quality?: number
}

/**
 * Reduz a imagem e a converte em data URL (JPEG), para caber no armazenamento
 * local da simulação. Com backend, as imagens serão enviadas para um storage.
 */
export async function resizeImageToDataUrl(file: File, { maxSize, quality = 0.78 }: ResizeOptions): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Não foi possível processar a imagem.')

  // Fundo branco para imagens com transparência (PNG/WEBP) virarem JPEG corretamente.
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  return canvas.toDataURL('image/jpeg', quality)
}

export const PROFILE_PHOTO_SIZE = { maxSize: 480 } as const
export const GALLERY_PHOTO_SIZE = { maxSize: 1200 } as const
