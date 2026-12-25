import { motion, useReducedMotion } from 'framer-motion'
import { EASE_OUT, IMAGES, SECTION_IDS } from '@/constants'
import { usePortfolioContent } from '@/hooks/usePortfolioContent'
import { scrollToSection } from '@/utils'

type FooterProps = {
  onNavigateSection?: (id: string) => void
}

export default function Footer({ onNavigateSection }: FooterProps) {
  const reduced = Boolean(useReducedMotion())
  const { site, ui } = usePortfolioContent()
  const year = new Date().getFullYear()

  const footerLeft = [
    { label: ui.nav.home, href: `#${SECTION_IDS.home}` },
    { label: ui.nav.projects, href: `#${SECTION_IDS.projects}` },
    { label: ui.nav.about, href: `#${SECTION_IDS.about}` },
  ] as const

  const footerRight = [
    { label: ui.nav.additional, href: `#${SECTION_IDS.parallax}` },
    { label: ui.nav.process, href: `#${SECTION_IDS.process}` },
    { label: ui.nav.contact, href: `#${SECTION_IDS.contact}` },
  ] as const

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
  }

  const handleNavClick = (href: string) => {
    const id = href.replace('#', '')
    if (onNavigateSection) {
      onNavigateSection(id)
      return
    }
    scrollToSection(id, reduced)
  }

  return (
    <footer className="relative overflow-x-clip px-6 pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] pt-10 text-paper md:px-12 md:pb-20 md:pt-12">
      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: reduced ? 0.2 : 0.56, ease: EASE_OUT }}
        className="mx-auto flex max-w-[1440px] flex-col items-center"
      >
        {/* Мобильная раскладка: два симметричных столбика ссылок по центру, а логотип M — внизу рядом с иконками */}
        <div className="grid w-full max-w-[340px] grid-cols-2 justify-items-center gap-x-8 md:hidden">
          <nav aria-label="Footer primary links" className="flex flex-col items-start">
            {footerLeft.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick(item.href)
                }}
                className="pressable inline-flex min-h-[40px] items-center font-display text-[11px] font-normal uppercase tracking-[0.18em] text-paper/75 transition-opacity duration-200 hover:text-paper"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <nav aria-label="Footer secondary links" className="flex flex-col items-start">
            {footerRight.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick(item.href)
                }}
                className="pressable inline-flex min-h-[40px] items-center font-display text-[11px] font-normal uppercase tracking-[0.18em] text-paper/75 transition-opacity duration-200 hover:text-paper"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Десктоп: симметричная 3-колоночная сетка с логотипом M по центру */}
        <div className="hidden w-full md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-12 lg:gap-16">
          <nav
            aria-label="Footer left navigation"
            className="flex flex-wrap items-center justify-end gap-9"
          >
            {footerLeft.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick(item.href)
                }}
                className="pressable inline-flex min-h-[44px] items-center font-display text-xs font-normal uppercase tracking-[0.2em] text-paper/70 transition-opacity duration-200 hover:text-paper"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label={`${site.name} — Back to top`}
            className="pressable inline-flex min-h-[44px] items-center justify-self-center hover:opacity-75"
          >
            <img
              src={IMAGES.logo.main}
              alt={`${site.name} monogram`}
              width={342}
              height={225}
              className="h-7 w-auto"
            />
          </button>

          <nav
            aria-label="Footer right navigation"
            className="flex flex-wrap items-center justify-start gap-9"
          >
            {footerRight.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick(item.href)
                }}
                className="pressable inline-flex min-h-[44px] items-center font-display text-xs font-normal uppercase tracking-[0.2em] text-paper/70 transition-opacity duration-200 hover:text-paper"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Круглые кнопки соцсетей + Uiverse кнопка Back to Top (на мобильном логотип M в этом же ряду) */}
        <div className="mt-9 flex items-center justify-center gap-3 md:mt-10">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label={`${site.name} — Back to top`}
            className="pressable mr-2 inline-flex min-h-[44px] items-center hover:opacity-75 md:hidden"
          >
            <img
              src={IMAGES.logo.main}
              alt={`${site.name} monogram`}
              width={342}
              height={225}
              className="h-6 w-auto"
            />
          </button>
          <a
            href={site.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${site.instagramHandle}`}
            className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.08] text-paper transition-colors duration-200 hover:bg-paper hover:text-ink"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-4 w-4 stroke-current">
              <rect x="3" y="3" width="18" height="18" rx="5" strokeWidth="1.6" />
              <circle cx="12" cy="12" r="4" strokeWidth="1.6" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>

          <a
            href={`mailto:${site.email}`}
            aria-label={`Email ${site.email}`}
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
          © {year} {site.name} — {site.location}. {site.availability}.
        </p>
      </motion.div>
    </footer>
  )
}
