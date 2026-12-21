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
    creative05: g('creative-05'),
    creative06: g('creative-06'),
    creative07: g('creative-07'),
    creative08: g('creative-08'),
    creative09: g('creative-09'),
    creative10: g('creative-10'),
    portrait01: g('portrait-01'),
    portrait02: g('portrait-02'),
    portrait03: g('portrait-03'),
    portrait04: g('portrait-04'),
    portrait05: g('portrait-05'),
    portrait06: g('portrait-06'),
    portrait07: g('portrait-07'),
    portrait08: g('portrait-08'),
    portrait09: g('portrait-09'),
    portrait10: g('portrait-10'),
    landscape01: g('landscape-01'),
    landscape02: g('landscape-02'),
    landscape03: g('landscape-03'),
    landscape04: g('landscape-04'),
    landscape05: g('landscape-05'),
    landscape06: g('landscape-06'),
    landscape07: g('landscape-07'),
    landscape08: g('landscape-08'),
    landscape09: g('landscape-09'),
    landscape10: g('landscape-10'),
  },
} as const
