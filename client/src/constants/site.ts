import type { ContactMethod } from '@/types'

export const SITE = {
  name: 'Milan Cvijetić',
  firstName: 'Milan',
  lastName: 'Cvijetić',
  role: 'Portrait & Concept Photographer',
  location: 'Linz, Austria',
  availability: 'Available for travel',
  principle: "Respect for everyone's time is important to me.",
} as const

export const CONTACT = {
  email: 'milan.cvijetic76@gmail.com',
  instagram: {
    handle: '@snapshotsbymilan',
    url: 'https://www.instagram.com/snapshotsbymilan/',
  },
} as const

export const CONTACT_METHODS: readonly ContactMethod[] = [
  'Email',
  'Phone / SMS',
  'WhatsApp',
  'Telegram',
  'Signal',
  'Instagram',
]
