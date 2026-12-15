import type { NavLink } from '@/types'
import { IMAGES } from './images'
import { CONTACT } from './site'

export const SECTION_IDS = {
  home: 'home',
  projects: 'projects',
  archive: 'archive',
  parallax: 'contact-sheet',
  about: 'about',
  process: 'process',
  contact: 'contact',
} as const

export const SPLIT_NAV_LEFT: readonly NavLink[] = [
  {
    label: 'Projects',
    href: `#${SECTION_IDS.projects}`,
    preview: IMAGES.gallery.creative02.src,
  },
  {
    label: 'Archive',
    href: `#${SECTION_IDS.archive}`,
    preview: IMAGES.gallery.portrait02.src,
  },
  {
    label: 'Process',
    href: `#${SECTION_IDS.process}`,
    preview: IMAGES.gallery.creative03.src,
  },
]

export const SPLIT_NAV_RIGHT: readonly NavLink[] = [
  {
    label: 'About',
    href: `#${SECTION_IDS.about}`,
    preview: IMAGES.gallery.portrait01.src,
  },
  {
    label: 'Instagram',
    href: CONTACT.instagram.url,
    preview: IMAGES.hero.main,
    external: true,
  },
  {
    label: 'Contact',
    href: `#${SECTION_IDS.contact}`,
    preview: IMAGES.gallery.landscape01.src,
  },
]

export const NAV_LINKS: NavLink[] = [
  {
    label: 'Projects',
    href: `#${SECTION_IDS.projects}`,
    preview: IMAGES.gallery.creative02.src,
  },
  {
    label: 'Archive',
    href: `#${SECTION_IDS.archive}`,
    preview: IMAGES.gallery.portrait02.src,
  },
  {
    label: 'About',
    href: `#${SECTION_IDS.about}`,
    preview: IMAGES.gallery.portrait01.src,
  },
  {
    label: 'Process',
    href: `#${SECTION_IDS.process}`,
    preview: IMAGES.gallery.creative03.src,
  },
  {
    label: 'Contact',
    href: `#${SECTION_IDS.contact}`,
    preview: IMAGES.gallery.landscape01.src,
  },
]

export const FOOTER_DIRECTORY: readonly NavLink[] = [
  {
    label: 'Creative Portraits',
    href: `#${SECTION_IDS.projects}`,
    preview: IMAGES.gallery.creative02.src,
  },
  {
    label: 'Selected Archive',
    href: `#${SECTION_IDS.archive}`,
    preview: IMAGES.gallery.portrait02.src,
  },
  {
    label: 'About & Process',
    href: `#${SECTION_IDS.process}`,
    preview: IMAGES.gallery.creative03.src,
  },
  {
    label: `Instagram ${CONTACT.instagram.handle}`,
    href: CONTACT.instagram.url,
    preview: IMAGES.hero.main,
    external: true,
  },
  {
    label: 'Book a Session',
    href: `#${SECTION_IDS.contact}`,
    preview: IMAGES.gallery.landscape02.src,
  },
]
