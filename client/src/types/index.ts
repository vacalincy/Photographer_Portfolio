// Типы для данных галереи
export interface GalleryPhoto {
  id: string
  src: string
  alt: string
  category: string
  width?: number
  height?: number
}

// Тип для формы контактов
export interface ContactFormData {
  name: string
  email: string
  message: string
}

// Тип для API-ответа
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

// Тип для навигационной ссылки
export interface NavLink {
  label: string
  href: string
}

// Тип для услуги
export interface Service {
  id: string
  title: string
  description: string
  price?: string
}
