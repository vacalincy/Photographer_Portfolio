import { useRef, useState, type MouseEvent } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import { CONTACT, EASE_OUT, IMAGES, SECTION_IDS, SITE } from '@/constants'

const FOOTER_LEFT = [
  { label: 'Home', href: `#${SECTION_IDS.home}`, preview: IMAGES.hero.main },
  { label: 'Projects', href: `#${SECTION_IDS.projects}`, preview: IMAGES.gallery.creative02.src },
  { label: 'About', href: `#${SECTION_IDS.about}`, preview: IMAGES.gallery.portrait01.src },
] as const

const FOOTER_RIGHT = [
  { label: 'Perspectives', href: `#${SECTION_IDS.parallax}`, preview: IMAGES.gallery.creative01.src },
  { label: 'Process', href: `#${SECTION_IDS.process}`, preview: IMAGES.gallery.creative03.src },
  { label: 'Contact', href: `#${SECTION_IDS.contact}`, preview: IMAGES.gallery.landscape02.src },
] as const

type FooterProps = {
  onNavigateSection?: (id: string) => void
}

export default function Footer({ onNavigateSection }: FooterProps) {
  const reduced = Boolean(useReducedMotion())
  const containerRef = useRef<HTMLElement>(null)
  const [hoveredPreview, setHoveredPreview] = useState<string | null>(null)
  const year = new Date().getFullYear()

  // Курсор-превью из Uilora image-reveal-footer
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const previewX = useSpring(mouseX, { stiffness: 180, damping: 20, mass: 0.5 })
  const previewY = useSpring(mouseY, { stiffness: 180, damping: 20, mass: 0.5 })

  const updatePreviewCoords = (clientX: number, clientY: number) => {
    if (reduced || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    mouseX.set(clientX - rect.left - 105)
    mouseY.set(clientY - rect.top - 135)
  }

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    updatePreviewCoords(e.clientX, e.clientY)
  }

  const activatePreview = (e: MouseEvent<HTMLAnchorElement>, preview: string) => {
    updatePreviewCoords(e.clientX, e.clientY)
    setHoveredPreview(preview)
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  const handleNavClick = (href: string) => {
    const id = href.replace('#', '')
    if (onNavigateSection) {
      onNavigateSection(id)
      return
    }
    document.getElementById(id)?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  return (
    <footer
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredPreview(null)}
      className="relative overflow-x-clip px-6 pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] pt-16 text-paper md:px-12 md:py-24"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col items-center">
        {/* Симметричная 3-колоночная сетка: логотип M строго по центру оси */}
        <div className="flex w-full flex-col items-center gap-8 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-12 lg:gap-16">
          <nav
            aria-label="Footer left navigation"
            className="flex flex-wrap items-center justify-center gap-6 md:justify-end md:gap-9"
          >
            {FOOTER_LEFT.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick(item.href)
                }}
                onMouseEnter={(e) => activatePreview(e, item.preview)}
                onMouseLeave={() => setHoveredPreview(null)}
                className="pressable inline-flex min-h-[44px] items-center font-display text-xs font-normal uppercase tracking-[0.2em] text-paper/70 transition-opacity duration-200 hover:text-paper"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label={`${SITE.name} — Back to top`}
            className="pressable inline-flex min-h-[44px] items-center justify-self-center hover:opacity-75"
          >
            <img
              src={IMAGES.logo.main}
              alt={`${SITE.name} monogram`}
              width={342}
              height={225}
              className="h-7 w-auto"
            />
          </button>

          <nav
            aria-label="Footer right navigation"
            className="flex flex-wrap items-center justify-center gap-6 md:justify-start md:gap-9"
          >
            {FOOTER_RIGHT.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick(item.href)
                }}
                onMouseEnter={(e) => activatePreview(e, item.preview)}
                onMouseLeave={() => setHoveredPreview(null)}
                className="pressable inline-flex min-h-[44px] items-center font-display text-xs font-normal uppercase tracking-[0.2em] text-paper/70 transition-opacity duration-200 hover:text-paper"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Круглые кнопки соцсетей + Uiverse кнопка Back to Top */}
        <div className="mt-10 flex items-center justify-center gap-3">
          <a
            href={CONTACT.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${CONTACT.instagram.handle}`}
            className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.08] text-paper transition-colors duration-200 hover:bg-paper hover:text-ink"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-4 w-4 stroke-current">
              <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth="1.6" />
              <circle cx="12" cy="12" r="4" strokeWidth="1.6" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>

          <a
            href={`mailto:${CONTACT.email}`}
            aria-label={`Email ${CONTACT.email}`}
            className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.08] text-paper transition-colors duration-200 hover:bg-paper hover:text-ink"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-4 w-4 stroke-current">
              <rect x="3" y="5" width="18" height="14" rx="2" strokeWidth="1.6" />
              <polyline points="3 7 12 13 21 7" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </a>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="uiverse-top-btn"
          >
            <svg viewBox="0 0 384 512" aria-hidden="true" className="uiverse-top-icon">
              <path d="M214.6 41.4c-12.5-12.5-32.8-12.5-45.3 0l-160 160c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L160 141.2V448c0 17.7 14.3 32 32 32s32-14.3 32-32V141.2L329.4 246.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-160-160z" />
            </svg>
            <span className="uiverse-top-label">Back to Top</span>
          </button>
        </div>

        {/* Копирайт внизу по центру */}
        <p className="mt-8 text-center font-sans text-xs font-light text-paper/45">
          © {year} {SITE.name} — {SITE.location}. {SITE.availability}.
        </p>
      </div>

      {/* Плавающее превью-фото, следующее за курсором на десктопе (Uilora image-reveal-footer) */}
      {!reduced && (
        <AnimatePresence>
          {hoveredPreview && (
            <motion.div
              aria-hidden="true"
              style={{ x: previewX, y: previewY }}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="pointer-events-none absolute left-0 top-0 z-20 hidden h-[270px] w-[210px] overflow-hidden rounded-none bg-canvas shadow-[0_24px_60px_rgba(0,0,0,0.5)] md:block"
            >
              <img
                src={hoveredPreview}
                alt=""
                className="h-full w-full object-cover"
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </footer>
  )
}
