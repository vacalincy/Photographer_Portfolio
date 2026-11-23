// Ссылки на изображения из папки public/images/
// Используй так: import { IMAGES } from '@/constants/images'
//               <img src={IMAGES.hero.main} />

export const IMAGES = {
  logo: {
    main: '/images/logo/logo.svg',
    // light: '/images/logo/logo-light.svg',
    // dark: '/images/logo/logo-dark.svg',
  },
  hero: {
    // main: '/images/hero/hero-main.jpg',
  },
  gallery: {
    // Фото для галереи добавляй сюда
    // photo1: '/images/gallery/photo-01.jpg',
  },
  sections: {
    // about: '/images/sections/about.jpg',
  },
} as const
