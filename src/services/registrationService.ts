import { DEFAULT_AVAILABILITY } from '../config/availabilityOptions'
import { EMPTY_VERIFICATION } from '../config/verificationOptions'
import { EXPERIENCE_YEARS } from '../config/registrationOptions'
import type { ProviderAccount } from '../interfaces/ProviderAccountInterface'
import type { ProviderRegistrationData } from '../interfaces/ProviderRegistrationInterface'
import { UserRole, type UserAccount } from '../interfaces/UserInterface'
import { createId, hashPassword } from '../utils/crypto'
import { GALLERY_PHOTO_SIZE, PROFILE_PHOTO_SIZE, resizeImageToDataUrl } from '../utils/image'
import { toStoredPhone } from '../utils/masks'
import { getEffectiveWhatsapp } from '../utils/registrationValidation'
import { slugify } from '../utils/text'
import { normalizeEmail } from '../utils/validators'
import { readDatabase, writeDatabase, type MockDatabase } from './mocks/database'
import { simulateRequest } from './mocks/latency'
import { assertEmailAvailable } from './mocks/providerRepository'
import { createSubscription } from './mocks/subscriptionRepository'

/**
 * Cadastro do prestador. Sem backend, cria o usuário e o cadastro na base simulada
 * (localStorage), o que permite entrar no painel logo em seguida.
 * Quando a API existir, só esta função precisará mudar.
 */

const SUMMARY_LENGTH = 160

function summarize(text: string): string {
  const clean = text.trim().replace(/\s+/g, ' ')
  if (clean.length <= SUMMARY_LENGTH) return clean
  return `${clean.slice(0, clean.lastIndexOf(' ', SUMMARY_LENGTH))}…`
}

function uniqueProviderSlug(name: string, db: Readonly<MockDatabase>): string {
  const base = slugify(name) || 'profissional'
  let slug = base
  for (let index = 2; db.providers.some((provider) => provider.slug === slug); index++) slug = `${base}-${index}`
  return slug
}

function getServiceAreas(data: ProviderRegistrationData): string[] {
  const areas = data.serviceRegion
    .split(/[,;]/)
    .map((area) => area.trim())
    .filter(Boolean)
  if (areas.length > 0) return areas
  if (data.coverage === 'estado') return ['Todo o estado']
  if (data.coverage === 'remoto') return ['Atendimento remoto']
  return [data.city.trim()]
}

export async function submitProviderRegistration(data: ProviderRegistrationData): Promise<void> {
  // Falha cedo se o e-mail já estiver em uso, antes de processar as imagens.
  assertEmailAvailable(readDatabase(), data.email, null)

  const [passwordHash, photoUrl, galleryUrls] = await Promise.all([
    hashPassword(data.password),
    data.profilePhoto ? resizeImageToDataUrl(data.profilePhoto.file, PROFILE_PHOTO_SIZE) : Promise.resolve(null),
    Promise.all(data.gallery.map((image) => resizeImageToDataUrl(image.file, GALLERY_PHOTO_SIZE))),
  ])

  return simulateRequest(() => {
    writeDatabase((db) => {
      assertEmailAvailable(db, data.email, null)
      const now = new Date().toISOString()
      const providerId = createId('p-')
      const userId = createId('u-')
      const category = db.categories.find((item) => item.id === data.categoryId)

      const provider: ProviderAccount = {
        id: providerId,
        slug: uniqueProviderSlug(data.businessName || data.name, db),
        userId,
        name: data.name.trim(),
        businessName: data.businessName.trim(),
        type: data.providerType,
        document: data.document,
        email: normalizeEmail(data.email),
        phone: toStoredPhone(data.phone),
        whatsapp: toStoredPhone(getEffectiveWhatsapp(data)),
        categoryId: data.categoryId,
        additionalCategoryIds: [],
        specialty: category?.name ?? data.services[0] ?? '',
        summary: summarize(data.description),
        about: data.description.trim(),
        services: data.services.map((name) => ({ name, description: '' })),
        yearsOfExperience: EXPERIENCE_YEARS[data.experience] ?? 0,
        location: { city: data.city.trim(), state: data.state },
        cep: data.cep,
        neighborhood: data.neighborhood.trim(),
        coverage: data.coverage || 'cidade',
        serviceAreas: getServiceAreas(data),
        photoUrl,
        gallery: galleryUrls.map((imageUrl, index) => ({ id: createId('g-'), title: `Trabalho ${index + 1}`, imageUrl })),
        availability: structuredClone(DEFAULT_AVAILABILITY),
        verification: { ...EMPTY_VERIFICATION },
        featured: false,
        // O cadastro não inicia o período gratuito: ele começa quando o prestador ativa o perfil.
        active: false,
        createdAt: now,
        updatedAt: now,
      }

      const user: UserAccount = {
        id: userId,
        name: provider.name,
        email: provider.email,
        role: UserRole.Provider,
        providerId,
        passwordHash,
        active: true,
        createdAt: now,
        lastLoginAt: null,
      }

      db.providers.push(provider)
      db.users.push(user)
      db.subscriptions.push(createSubscription(providerId))
    })
  }, 900)
}
