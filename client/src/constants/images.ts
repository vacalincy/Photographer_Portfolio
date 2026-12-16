// Ссылки на изображения из public/images/
const g = (name: string) => ({
  src: `/images/gallery/${name}.jpg`,
  thumb: `/images/gallery/${name}-thumb.jpg`,
})

export const IMAGES = {
  logo: {
    main: '/images/logo/logo.png',
  },
  hero: {
    main: '/images/hero/hero-main.jpg',
  },
  sections: {
    milanPortrait: '/images/sections/milan-portrait.png',
  },
  gallery: {
    creative01: g('creative-01'),
    creative02: g('creative-02'),
    creative03: g('creative-03'),
    creative04: g('creative-04'),
    portrait01: g('portrait-01'),
    portrait02: g('portrait-02'),
    portrait03: g('portrait-03'),
    portrait04: g('portrait-04'),
    landscape01: g('landscape-01'),
    landscape02: g('landscape-02'),
    landscape03: g('landscape-03'),
    landscape04: g('landscape-04'),
  },
} as const
