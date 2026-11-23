// Категории портфолио — настроишь под реальный стиль Milan
export const GALLERY_CATEGORIES = [
  // 'All',
  // 'Portrait',
  // 'Landscape',
  // 'Wedding',
  // 'Street',
] as const

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]

// Услуги — заполнишь позже
export const SERVICES = [
  // {
  //   id: 'portrait',
  //   title: 'Portrait Sessions',
  //   description: '...',
  //   price: 'From $XXX',
  // },
] as const
