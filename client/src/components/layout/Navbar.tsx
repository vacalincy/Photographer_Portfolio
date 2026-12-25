import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type PanInfo,
} from 'framer-motion'
import {
  EASE_OUT,
  IMAGES,
  SECTION_IDS,
} from '@/constants'
import { usePortfolioContent } from '@/hooks/usePortfolioContent'
import { useLanguage } from '@/hooks/useLanguage'
import type { SeriesId } from '@/types'
import { scrollToSection } from '@/utils'

type MenuItem = {
  id: string
  label: string
  icon: ReactNode
}

const MENU_ITEMS: readonly MenuItem[] = [
  {
    id: SECTION_IDS.home,
    label: 'Home',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <path
          d="M3.5 8.4L10 3.2l6.5 5.2v7.3a1.3 1.3 0 0 1-1.3 1.3H4.8a1.3 1.3 0 0 1-1.3-1.3V8.4Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: SECTION_IDS.about,
    label: 'About',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <circle cx="10" cy="7" r="2.9" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M4.4 16.6c.85-2.8 3-4.3 5.6-4.3s4.75 1.5 5.6 4.3"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: SECTION_IDS.projects,
    label: 'Projects',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <rect
          x="3"
          y="3.5"
          width="14"
          height="13"
          rx="2.4"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <circle cx="7.4" cy="7.8" r="1.2" fill="currentColor" />
        <path
          d="M4.2 14.8l3.9-3.6 2.9 2.5 2.4-2.1 2.6 3.2"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: SECTION_IDS.process,
    label: 'Process',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <path
          d="M10 2.8l1.75 4.45L16.2 9l-4.45 1.75L10 15.2l-1.75-4.45L3.8 9l4.45-1.75L10 2.8Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: SECTION_IDS.parallax,
    label: 'Additional Work',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <rect
          x="3.2"
          y="3.2"
          width="5.6"
          height="5.6"
          rx="1.3"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <rect
          x="11.2"
          y="3.2"
          width="5.6"
          height="5.6"
          rx="1.3"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <rect
          x="3.2"
          y="11.2"
          width="5.6"
          height="5.6"
          rx="1.3"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <rect
          x="11.2"
          y="11.2"
          width="5.6"
          height="5.6"
          rx="1.3"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    ),
  },
  {
    id: SECTION_IDS.contact,
    label: 'Contact',
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <rect
          x="2.8"
          y="4.4"
          width="14.4"
          height="11.2"
          rx="2.2"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M3.6 5.6L10 10.4l6.4-4.8"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
] as const

type NavbarProps = {
  activeSeriesId?: SeriesId | null
  onNavigateSection?: (id: string) => void
  onOpenSeries?: (seriesId: SeriesId) => void
}

export default function Navbar({
  activeSeriesId = null,
  onNavigateSection,
  onOpenSeries,
}: NavbarProps) {
  const reduced = Boolean(useReducedMotion())
  const { site, series, ui } = usePortfolioContent()
  const { lang, setLang } = useLanguage()

  const navLabelById: Record<string, string> = {
    [SECTION_IDS.home]: ui.nav.home,
    [SECTION_IDS.about]: ui.nav.about,
    [SECTION_IDS.projects]: ui.nav.projects,
    [SECTION_IDS.process]: ui.nav.process,
    [SECTION_IDS.parallax]: ui.nav.additional,
    [SECTION_IDS.contact]: ui.nav.contact,
  }
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<string>(SECTION_IDS.home)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const copyTimerRef = useRef<number | null>(null)

  const closeMenu = (restoreFocus = false) => {
    setMenuOpen(false)
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus())
    }
  }

  // Отслеживание текущей секции на главной странице для мягкой подсветки активного пункта в сайдбаре
  useEffect(() => {
    if (activeSeriesId) return
    const ids = MENU_ITEMS.map((item) => item.id)
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: [0, 0.25, 0.5] },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [activeSeriesId])

  useEffect(() => {
    if (!menuOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const navigateToSection = (id: string) => {
    document.body.style.overflow = ''
    closeMenu(false)
    setActiveSection(id)
    if (onNavigateSection) {
      onNavigateSection(id)
      return
    }
    requestAnimationFrame(() => {
      scrollToSection(id, reduced)
    })
  }

  const navigateToSeries = (seriesId: SeriesId) => {
    closeMenu(false)
    onOpenSeries?.(seriesId)
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopiedEmail(true)
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      window.location.href = `mailto:${site.email}`
    }
  }

  const handlePanelDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (info.offset.x > 75 || info.velocity.x > 380) {
      closeMenu(false)
    }
  }

  return (
    <>
      {/* Верхняя шапка: логотип по центру, кнопка открытия сайдбара справа */}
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
              navigateToSection(SECTION_IDS.home)
            }}
            aria-label={`${site.name} — Home`}
            className="pointer-events-auto pressable inline-flex min-h-[44px] items-center justify-self-center hover:opacity-75"
          >
            <img
              src={IMAGES.logo.main}
              alt={`${site.name} logo`}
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
            aria-controls="site-menu-sidebar"
            className={`pressable inline-flex min-h-[44px] min-w-[44px] items-center justify-end justify-self-end text-paper transition-opacity duration-200 hover:opacity-75 ${
              menuOpen ? 'pointer-events-none opacity-0' : 'pointer-events-auto'
            }`}
          >
            <span aria-hidden="true" className="flex w-6 flex-col gap-[6px]">
              <span className="block h-[1.5px] w-full bg-paper" />
              <span className="block h-[1.5px] w-full bg-paper" />
              <span className="block h-[1.5px] w-full bg-paper" />
            </span>
          </button>
        </nav>
      </motion.header>

      {/* Правый полновысотный стеклянный сайдбар поверх контента сайта */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Прозрачный слой для закрытия по клику вне сайдбара — без затемнения и без размытия страницы */}
            <div
              aria-hidden="true"
              onClick={() => closeMenu(false)}
              className="fixed inset-0 z-50 bg-transparent"
            />

            <motion.aside
              ref={panelRef}
              id="site-menu-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              tabIndex={-1}
              drag={reduced ? false : 'x'}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: 0, right: 0.45 }}
              onDragEnd={handlePanelDragEnd}
              initial={reduced ? { opacity: 0 } : { x: '100%' }}
              animate={
                reduced
                  ? { opacity: 1, transition: { duration: 0.15 } }
                  : {
                      x: '0%',
                      transition: {
                        duration: 0.38,
                        ease: [0.32, 0.72, 0, 1],
                      },
                    }
              }
              exit={
                reduced
                  ? { opacity: 0, transition: { duration: 0.12 } }
                  : {
                      x: '100%',
                      transition: {
                        duration: 0.28,
                        ease: [0.32, 0.72, 0, 1],
                      },
                    }
              }
              className="fixed inset-y-0 right-0 z-50 flex h-dvh w-[min(88vw,390px)] flex-col justify-between overflow-hidden rounded-none bg-white/[0.06] px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-[calc(1.25rem+env(safe-area-inset-top,0px))] text-paper shadow-[inset_1px_0_0_rgba(255,255,255,0.12)] outline-none backdrop-blur-2xl backdrop-saturate-125 sm:px-7 sm:py-7"
            >
              {/* Мягкий стеклянный блик в верхнем левом углу карточки */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(110% 55% at 0% 0%, rgba(255, 255, 255, 0.08) 0%, transparent 62%)',
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* 1. Шапка сайдбара: логотип M + Имя и фамилия + локация + кнопка закрытия */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <a
                  href={`#${SECTION_IDS.home}`}
                  onClick={(e) => {
                    e.preventDefault()
                    navigateToSection(SECTION_IDS.home)
                  }}
                  className="pressable flex min-w-0 items-center gap-3.5 rounded-2xl pr-2"
                >
                  <img
                    src={IMAGES.logo.main}
                    alt=""
                    width={342}
                    height={225}
                    className="h-[34px] w-auto shrink-0"
                  />

                  <span className="min-w-0">
                    <span className="block truncate font-serif text-[1.35rem] font-normal leading-[1.05] text-paper">
                      {site.name}
                    </span>
                    <span className="mt-1 block truncate font-sans text-xs font-light leading-none text-paper/50">
                      {site.location}
                    </span>
                  </span>
                </a>

                <button
                  type="button"
                  onClick={() => closeMenu(true)}
                  aria-label="Close navigation menu"
                  className="pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-lg font-light text-paper/80 hover:bg-white/[0.14] hover:text-paper focus-visible:rounded-full"
                >
                  <span aria-hidden="true" className="leading-none">
                    ×
                  </span>
                </button>
              </div>

              {/* 2. Центральная прокручиваемая навигация + быстрый переход по сериям */}
              <div className="scrollbar-none relative z-10 my-4 flex-1 space-y-5 overflow-y-auto overscroll-contain py-1">
                <nav aria-label="Sidebar sections">
                  <ul className="space-y-1">
                    {MENU_ITEMS.map((item, idx) => {
                      const isCurrent =
                        !activeSeriesId && activeSection === item.id
                      return (
                        <motion.li
                          key={item.id}
                          initial={
                            reduced ? { opacity: 0 } : { opacity: 0, x: 14 }
                          }
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: reduced ? 0.14 : 0.34,
                            delay: reduced ? 0 : 0.04 + idx * 0.03,
                            ease: EASE_OUT,
                          }}
                        >
                          <a
                            href={`#${item.id}`}
                            aria-current={isCurrent ? 'location' : undefined}
                            onClick={(e) => {
                              e.preventDefault()
                              navigateToSection(item.id)
                            }}
                            className={`pressable group flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 font-sans text-sm transition-colors duration-200 ${
                              isCurrent
                                ? 'bg-white/[0.1] font-medium text-paper shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                                : 'font-normal text-paper/72 hover:bg-white/[0.055] hover:text-paper'
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <span
                                className={`transition-colors duration-200 ${
                                  isCurrent
                                    ? 'text-paper'
                                    : 'text-paper/50 group-hover:text-paper/90'
                                }`}
                              >
                                {item.icon}
                              </span>
                              <span>{navLabelById[item.id] ?? item.label}</span>
                            </span>

                            <span
                              aria-hidden="true"
                              className={`font-sans text-xs transition-all duration-200 ${
                                isCurrent
                                  ? 'translate-x-0 text-paper/75'
                                  : '-translate-x-1 text-paper/0 group-hover:translate-x-0 group-hover:text-paper/55'
                              }`}
                            >
                              →
                            </span>
                          </a>
                        </motion.li>
                      )
                    })}
                  </ul>
                </nav>

                {onOpenSeries && (
                  <div className="space-y-1.5 px-1">
                    <p className="px-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-paper/40">
                      Galleries
                    </p>

                    <ul className="space-y-1">
                      {series.map((item) => {
                        const isActiveSeries = activeSeriesId === item.id
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => navigateToSeries(item.id)}
                              className={`pressable group flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 py-2 text-left font-sans text-[13px] transition-colors duration-200 ${
                                isActiveSeries
                                  ? 'bg-white/[0.1] font-medium text-paper'
                                  : 'font-light text-paper/62 hover:bg-white/[0.05] hover:text-paper'
                              }`}
                            >
                              <span className="flex items-center gap-2.5">
                                <span className="font-sans text-[11px] font-medium tabular-nums text-paper/35 group-hover:text-paper/65">
                                  {item.index}
                                </span>
                                <span>{item.title}</span>
                              </span>

                              <span
                                aria-hidden="true"
                                className="text-xs text-paper/35 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-paper/75"
                              >
                                ↗
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
              </div>

              {/* Переключатель языка DE / EN */}
              <div className="relative z-10 flex items-center justify-between rounded-2xl bg-white/[0.04] px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]">
                <span className="font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-paper/45">
                  {ui.nav.language}
                </span>
                <div
                  role="group"
                  aria-label={ui.nav.language}
                  className="inline-flex rounded-full bg-white/[0.06] p-0.5"
                >
                  {(['de', 'en'] as const).map((code) => {
                    const active = lang === code
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLang(code)}
                        aria-pressed={active}
                        className={`rounded-full px-3 py-1 font-sans text-[11px] font-medium uppercase tracking-[0.12em] transition-colors duration-200 ${
                          active
                            ? 'bg-paper text-ink shadow-sm'
                            : 'text-paper/65 hover:text-paper'
                        }`}
                      >
                        {code}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 3. Нижний стеклянный блок быстрых контактов */}
              <div className="relative z-10 space-y-2 rounded-2xl bg-white/[0.05] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                <div className="px-1">
                  <span className="font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-paper/40">
                    {ui.nav.quickContact}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void copyEmail()}
                    aria-label={`Copy email ${site.email}`}
                    className="pressable flex min-h-[42px] min-w-0 flex-1 items-center justify-between gap-2 rounded-xl bg-white/[0.055] px-3 py-2 text-left font-sans text-xs font-light text-paper/85 hover:bg-white/[0.1] hover:text-paper"
                  >
                    <span className="truncate">{site.email}</span>
                    <span className="shrink-0 rounded-full bg-white/[0.1] px-2 py-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.14em] text-paper/85">
                      {copiedEmail ? ui.nav.language === 'Sprache' ? 'Kopiert' : 'Copied' : ui.nav.language === 'Sprache' ? 'Kopieren' : 'Copy'}
                    </span>
                  </button>

                  <a
                    href={`mailto:${site.email}`}
                    aria-label={`Send email to ${site.email}`}
                    className="pressable inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-white/[0.055] text-paper/75 hover:bg-white/[0.12] hover:text-paper"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                      className="h-4 w-4"
                    >
                      <rect
                        x="2.8"
                        y="4.4"
                        width="14.4"
                        height="11.2"
                        rx="2.2"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M3.6 5.6L10 10.4l6.4-4.8"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                </div>

                <a
                  href={site.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable flex min-h-[42px] items-center justify-between rounded-xl bg-white/[0.055] px-3 py-2 font-sans text-xs font-light text-paper/85 hover:bg-white/[0.1] hover:text-paper"
                >
                  <span className="flex items-center gap-2.5">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="h-3.5 w-3.5 stroke-current text-paper/65"
                    >
                      <rect
                        x="3"
                        y="3"
                        width="18"
                        height="18"
                        rx="5"
                        strokeWidth="1.6"
                      />
                      <circle cx="12" cy="12" r="4" strokeWidth="1.6" />
                      <circle
                        cx="17.5"
                        cy="6.5"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                    <span>Instagram {site.instagramHandle}</span>
                  </span>
                  <span aria-hidden="true" className="text-paper/55">
                    ↗
                  </span>
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
