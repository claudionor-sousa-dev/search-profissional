import type { IconName } from '../components/Icon'

export interface Category {
  id: string
  slug: string
  name: string
  description: string
  icon: IconName
}
