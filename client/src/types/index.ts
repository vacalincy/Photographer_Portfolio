export type ContactMethod =
  | 'Email'
  | 'Phone / SMS'
  | 'WhatsApp'
  | 'Telegram'
  | 'Signal'
  | 'Instagram'

export type SeriesId = string

export type PhotoLayoutSize =
  | 'auto'
  | 'full-wide'
  | 'centered-feature'
  | 'two-vertical'
  | 'two-wide'
  | 'three-columns'

export interface GalleryPhoto {
  id: string
  src: string
  srcSet?: string
  thumb: string
  alt: string
  title: string
  seriesTag: string
  category: SeriesId
  position?: string
  mono?: boolean
  layoutSize?: PhotoLayoutSize
}

export interface FeaturedSeries {
  id: SeriesId
  index: string
  title: string
  tag: string
  subtitle: string
  cover: string
  coverSrcSet?: string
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
