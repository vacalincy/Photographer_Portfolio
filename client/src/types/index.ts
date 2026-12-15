export type ContactMethod =
  | 'Email'
  | 'Phone / SMS'
  | 'WhatsApp'
  | 'Telegram'
  | 'Signal'
  | 'Instagram'

export type GalleryCategoryId =
  | 'all'
  | 'creative-portraits'
  | 'portraits'
  | 'landscapes-cities'

export type SeriesId = 'creative-portraits' | 'portraits' | 'landscapes-cities'

export type ShootFocus =
  | 'Creative Portrait'
  | 'Portrait Session'
  | 'Editorial Concept'
  | 'Cities & Landscapes'
  | 'Spontaneous Shoot'

export interface GalleryPhoto {
  id: string
  src: string
  thumb: string
  alt: string
  title: string
  seriesTag: string
  category: Exclude<GalleryCategoryId, 'all'>
  position?: string
  mono?: boolean
}

export interface FeaturedSeries {
  id: SeriesId
  index: string
  title: string
  tag: string
  subtitle: string
  cover: string
  position?: string
  mono?: boolean
  photoIds: string[]
}

export interface CategoryMeta {
  id: GalleryCategoryId
  label: string
  shortLabel: string
  cover: string
  subtitle: string
}

export interface ContactFormData {
  name: string
  email: string
  preferredContact: ContactMethod
  contactDetail: string
  message: string
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

export interface NavLink {
  label: string
  href: string
  preview: string
  external?: boolean
}
