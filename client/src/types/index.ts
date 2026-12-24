export type ContactMethod =
  | 'Email'
  | 'Phone / SMS'
  | 'WhatsApp'
  | 'Telegram'
  | 'Signal'
  | 'Instagram'

export type SeriesId = 'creative-portraits' | 'portraits' | 'landscapes-cities'

export interface GalleryPhoto {
  id: string
  src: string
  thumb: string
  alt: string
  title: string
  seriesTag: string
  category: SeriesId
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

export interface ContactFormData {
  name: string
  email: string
  preferredContact: ContactMethod
  contactDetail: string
  message: string
  website?: string
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}
