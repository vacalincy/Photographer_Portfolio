import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CONTACT, EASE_OUT, IMAGES, SECTION_IDS, SITE } from '@/constants'

const MENU_ITEMS = [
  { label: 'Home', href: `#${SECTION_IDS.home}`, preview: IMAGES.hero.main },
  {
    label: 'Projects',
    href: `#${SECTION_IDS.projects}`,
    preview: IMAGES.gallery.creative02.src,
  },
  { label: 'About', href: `#${SECTION_IDS.about}`, preview: IMAGES.gallery.portrait01.src },
  {
    label: 'Additional Work',
    href: `#${SECTION_IDS.parallax}`,
    preview: IMAGES.gallery.creative01.src,
  },
  { label: 'Process', href: `#${SECTION_IDS.process}`, preview: IMAGES.gallery.creative03.src },
  { label: 'Contact', href: `#${SECTION_IDS.contact}`, preview: IMAGES.gallery.landscape01.src },
] as const

type NavbarProps = {
  onNavigateSection?: (id: string) => void
}

export default function Navbar({ onNavigateSection }: NavbarProps) {
  const reduced = Boolean(useReducedMotion())
  const [menuOpen, setMenuOpen] = useState(false)
  const [hoveredPreview, setHoveredPreview] = useState<string>(MENU_ITEMS[0].preview)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)

  const closeMenu = (restoreFocus = false) => {
    setMenuOpen(false)
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus())
    }
  }

  useEffect(() => {
    if (!menuOpen) return
    closeBtnRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const scrollToHref = (href: string) => {
    closeMenu(false)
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
    <>
      {/* Логотип по центру, меню справа — плавное появление при загрузке */}
      <motion.header
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduced ? 0.2 : 0.55,
          delay: reduced ? 0 : 0.24,
          ease: EASE_OUT,
        }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 px-6 pb-4 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] md:px-10 md:pt-7"
      >
        <nav
          aria-label="Primary"
          className="mx-auto grid max-w-[1760px] grid-cols-3 items-center"
        >
          <span aria-hidden="true" />

          <a
            href={`#${SECTION_IDS.home}`}
            onClick={(e) => {
              e.preventDefault()
              scrollToHref(`#${SECTION_IDS.home}`)
            }}
            aria-label={`${SITE.name} — Home`}
            className="pointer-events-auto pressable inline-flex min-h-[44px] items-center justify-self-center hover:opacity-75"
          >
            <img
              src={IMAGES.logo.main}
              alt={`${SITE.name} logo`}
              width={342}
              height={225}
              className="h-6 w-auto md:h-7"
            />
          </a>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="site-menu-overlay"
            className="pointer-events-auto pressable inline-flex min-h-[44px] min-w-[44px] items-center justify-end justify-self-end text-paper hover:opacity-75"
          >
            <span aria-hidden="true" className="flex w-6 flex-col gap-[6px]">
              <span className="block h-[1.5px] w-full bg-paper" />
              <span className="block h-[1.5px] w-full bg-paper" />
              <span className="block h-[1.5px] w-full bg-paper" />
            </span>
          </button>
        </nav>
      </motion.header>

      {/* Полноэкранный оверлей меню в мягком тёмном оттенке */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-menu-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0, pointerEvents: 'auto' as const }}
            animate={{
              opacity: 1,
              pointerEvents: 'auto' as const,
              transition: { duration: reduced ? 0.14 : 0.26, ease: EASE_OUT },
            }}
            exit={{
              opacity: 0,
              pointerEvents: 'none' as const,
              transition: { duration: reduced ? 0.1 : 0.18, ease: EASE_OUT },
            }}
            className="fixed inset-0 z-50 flex h-dvh flex-col justify-between bg-overlay px-6 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))] pt-[calc(1.25rem+env(safe-area-inset-top,0px))] md:px-10 md:py-7"
          >
            <div className="mx-auto grid w-full max-w-[1760px] grid-cols-3 items-center">
              <span aria-hidden="true" />

              <img
                src={IMAGES.logo.main}
                alt={SITE.name}
                width={342}
                height={225}
                className="h-6 w-auto justify-self-center opacity-90 md:h-7"
              />

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => closeMenu(true)}
                aria-label="Close menu"
                className="eyebrow pressable inline-flex min-h-[44px] items-center justify-self-end gap-2.5 text-paper/80 hover:text-paper"
              >
                <span>Close</span>
                <span aria-hidden="true" className="text-lg leading-none">
                  ×
                </span>
              </button>
            </div>

            <div className="mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-12 overflow-y-auto overscroll-contain py-6 md:grid-cols-12">
              <nav aria-label="Overlay menu" className="md:col-span-6">
                <ul className="space-y-3 md:space-y-4">
                  {MENU_ITEMS.map((link, idx) => (
                    <motion.li
                      key={link.href}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduced ? 0.14 : 0.42,
                        delay: reduced ? 0 : 0.05 + idx * 0.045,
                        ease: EASE_OUT,
                      }}
                    >
                      <a
                        href={link.href}
                        onMouseEnter={() => setHoveredPreview(link.preview)}
                        onFocus={() => setHoveredPreview(link.preview)}
                        onClick={(e) => {
                          e.preventDefault()
                          scrollToHref(link.href)
                        }}
                        className="pressable inline-block font-display text-[clamp(1.65rem,3.6vw,3.1rem)] font-extralight uppercase tracking-[0.16em] text-paper/75 transition-transform duration-300 ease-out hover:translate-x-2 hover:text-paper"
                      >
                        {link.label}
                      </a>
                    </motion.li>
                  ))}
                </ul>

              </nav>

              <div className="flex flex-col justify-between gap-8 md:col-span-6 md:items-end md:text-right">
                <div className="hidden aspect-[4/5] w-full max-w-[300px] overflow-hidden rounded-none bg-surface md:block">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.img
                      key={hoveredPreview}
                      src={hoveredPreview}
                      alt=""
                      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduced ? 0.12 : 0.36, ease: EASE_OUT }}
                      className="h-full w-full object-cover"
                    />
                  </AnimatePresence>
                </div>

                <div className="space-y-2 font-sans text-sm font-light text-paper/70">
                  <p>
                    <a
                      href={`mailto:${CONTACT.email}`}
                      className="text-paper transition-opacity duration-200 hover:opacity-75"
                    >
                      {CONTACT.email}
                    </a>
                  </p>
                  <p>
                    <a
                      href={CONTACT.instagram.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-paper transition-opacity duration-200 hover:opacity-75"
                    >
                      Instagram {CONTACT.instagram.handle} ↗
                    </a>
                  </p>
                  <p className="text-muted">
                    {SITE.location} — {SITE.availability}
                  </p>
                </div>
              </div>
            </div>

            <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 font-sans text-xs font-light text-paper/45">
              <span>{SITE.name}</span>
              <span>{SITE.principle}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
