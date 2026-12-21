import { useLayoutEffect, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import SplitText from '@/components/ui/SplitText'
import { EASE_OUT } from '@/constants'
import type { FeaturedSeries, GalleryPhoto } from '@/types'

type CategoryGalleryPageProps = {
  series: FeaturedSeries
  photos: GalleryPhoto[]
  onBack: () => void
  onOpenLightbox: (photos: GalleryPhoto[], initialIndex: number, title: string) => void
}

const SERIES_EDITORIAL_COPY: Record<FeaturedSeries['id'], [string, string]> = {
  'creative-portraits': [
    'Creative Portraits are built around atmosphere, sculpted light and intentional visual contrast. Rather than relying on standard studio setups, each session explores color temperature, shadow geometry and expressive framing tailored to the person in front of the lens.',
    'Every concept begins with a personal conversation and visual references — whether we shoot in Linz or on location — so the final series feels unmistakable, honest and unhurried.',
  ],
  portraits: [
    'Honest portrait photography strips away unnecessary noise and focuses on presence, posture and quiet expression. Working with natural light or minimal monochrome studio setups, the goal is a frame that still feels true years later.',
    'Sessions are paced calmly around each person, giving space for both planned compositions and spontaneous moments when the light shifts.',
  ],
  'landscapes-cities': [
    'Between portrait commissions, the camera turns toward alpine horizons, quiet streets and shifting evening light across Austria and beyond. The focus stays on clean geometry, scale and stillness.',
    'Each frame is captured on location with patience for atmosphere — blue hour reflections, low clouds over mountain ridges and empty urban lines.',
  ],
}

export default function CategoryGalleryPage({
  series,
  photos,
  onBack,
  onOpenLightbox,
}: CategoryGalleryPageProps) {
  const reduced = Boolean(useReducedMotion())
  const heroRef = useRef<HTMLElement>(null)
  const featureRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroY = useTransform(heroProgress, [0, 1], ['0%', '20%'])

  const { scrollYProgress: featureProgress } = useScroll({
    target: featureRef,
    offset: ['start end', 'end start'],
  })
  const featureY = useTransform(featureProgress, [0, 1], ['-18%', '18%'])

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [series.id])

  const copy = SERIES_EDITORIAL_COPY[series.id]
  const featurePhoto = photos[photos.length - 1] ?? photos[0]

  const scrollToIntro = () => {
    document.getElementById('category-intro')?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  return (
    <div className="text-paper">
      {/* 1. Полноэкранный Hero категории: при активном ambient-стеке фон и тень переносятся в фиксированный слой 0 без шва (как на yizhenzhang.art) */}
      <section
        ref={heroRef}
        aria-label={series.title}
        data-ambient-zone="true"
        data-ambient-hero="true"
        data-ambient-src={series.cover}
        data-ambient-mono={series.mono ? 'true' : undefined}
        data-ambient-position={series.position ?? '50% 50%'}
        className="amb-hero-section relative h-svh min-h-[620px] w-full overflow-hidden bg-canvas"
      >
        <motion.div
          style={reduced ? undefined : { y: heroY }}
          className="amb-hero-fallback pointer-events-none absolute inset-x-0 -bottom-[6%] -top-[28%] will-change-transform"
        >
          <img
            src={series.cover}
            alt={series.title}
            style={{ objectPosition: series.position ?? '50% 50%' }}
            className={`h-full w-full object-cover ${series.mono ? 'grayscale' : ''}`}
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="amb-hero-fallback pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0D0D]/40 via-[#0D0D0D]/15 to-[#0D0D0D]/45"
        />

        {/* Кнопка возврата слева вверху */}
        <button
          type="button"
          onClick={onBack}
          className="eyebrow pressable fixed left-6 top-[calc(1.25rem+env(safe-area-inset-top,0px))] z-40 inline-flex min-h-[44px] items-center gap-2 text-paper/80 hover:text-paper md:left-10 md:top-7"
        >
          <span aria-hidden="true">←</span>
          <span>Back</span>
        </button>

        {/* Заголовок серии по центру с побуквенным проявлением */}
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center">
          <SplitText
            as="h1"
            text={series.title}
            trigger="mount"
            delay={0.12}
            stagger={0.024}
            className="max-w-5xl font-serif text-[clamp(2.1rem,6vw,6rem)] font-semibold uppercase leading-[1.136] text-paper"
          />
        </div>

        {/* Нижний призыв SCROLL ∨ */}
        <button
          type="button"
          onClick={scrollToIntro}
          aria-label="Scroll to gallery"
          className="pressable absolute bottom-6 left-1/2 z-10 flex min-h-[44px] -translate-x-1/2 flex-col items-center gap-1.5 pb-[env(safe-area-inset-bottom,0px)] text-paper/75 hover:text-paper md:bottom-8"
        >
          <span className="font-display text-[11px] font-light uppercase tracking-[0.26em]">
            Scroll
          </span>
          <svg
            viewBox="0 0 24 14"
            fill="none"
            aria-hidden="true"
            className="h-3.5 w-6 stroke-current"
          >
            <polyline points="2 2 12 11 22 2" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </button>
      </section>

      {/* 2. Текстовый вводный блок (аналог белого текстового блока на manscaped-pixels) */}
      <section
        id="category-intro"
        className="mx-auto max-w-[1100px] px-6 py-20 md:px-12 md:py-28"
      >
        <div className="space-y-6 font-sans text-base font-light leading-relaxed text-paper/80 md:text-lg">
          {copy.map((paragraph, idx) => (
            <motion.p
              key={idx}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: reduced ? 0.2 : 0.54,
                delay: reduced ? 0 : idx * 0.1,
                ease: EASE_OUT,
              }}
            >
              {paragraph}
            </motion.p>
          ))}
        </div>
      </section>

      {/* 3. Широкий параллакс-кадр в единой сетке 1440px, окружённый своим размытым свечением без горизонтальных стыков */}
      {featurePhoto && (
        <section
          aria-label="Featured frame"
          data-ambient-zone="true"
          data-ambient-src={featurePhoto.src}
          data-ambient-mono={featurePhoto.mono ? 'true' : undefined}
          data-ambient-position={featurePhoto.position ?? '50% 50%'}
          className="mx-auto max-w-[1440px] px-6 md:px-12"
        >
          <div
            ref={featureRef}
            className="relative h-[64svh] min-h-[420px] w-full overflow-hidden rounded-none bg-canvas/40 md:h-[80svh]"
          >
            <motion.div
              style={reduced ? undefined : { y: featureY }}
              className="pointer-events-none absolute inset-x-0 -bottom-[24%] -top-[24%] will-change-transform"
            >
              <img
                src={featurePhoto.src}
                alt={featurePhoto.alt}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: featurePhoto.position ?? '50% 50%' }}
                className={`h-full w-full object-cover ${featurePhoto.mono ? 'grayscale' : ''}`}
              />
            </motion.div>
          </div>
        </section>
      )}

      {/* 4. 2-колоночная галерея 3:4 с широкими отступами (по одной плавной ambient-зоне на каждый вертикальный ряд) */}
      <section
        aria-label={`${series.title} gallery`}
        className="mx-auto max-w-[1440px] px-6 py-16 md:px-12 md:py-28"
      >
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
          {photos.map((photo, idx) => {
            const isRowAnchor = idx % 2 === 0
            const rowAmbientPhoto = idx === 0 ? (photos[1] ?? photo) : photo
            return (
              <motion.button
                key={photo.id}
                type="button"
                onClick={() => onOpenLightbox(photos, idx, series.title)}
                data-ambient-zone={isRowAnchor ? 'true' : undefined}
                data-ambient-src={isRowAnchor ? rowAmbientPhoto.src : undefined}
                data-ambient-mono={
                  isRowAnchor && rowAmbientPhoto.mono ? 'true' : undefined
                }
                data-ambient-position={
                  isRowAnchor ? (rowAmbientPhoto.position ?? '50% 50%') : undefined
                }
                aria-label={`Inspect ${photo.alt}`}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 28, scale: 0.965, filter: 'blur(6px)' }
                }
                whileInView={
                  reduced
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
                }
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: reduced ? 0.2 : 0.65,
                  delay: reduced ? 0 : (idx % 2) * 0.09,
                  ease: EASE_OUT,
                }}
                className="group relative aspect-[3/4] w-full overflow-hidden rounded-none bg-canvas/40 text-left"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: photo.position ?? '50% 50%' }}
                  className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] ${
                    photo.mono ? 'grayscale' : ''
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#0D0D0D]/0 transition-colors duration-300 group-hover:bg-[#0D0D0D]/22"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between p-5 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="font-sans text-sm font-light text-paper">
                    {photo.title}
                  </span>
                  <span className="eyebrow text-paper/80">View →</span>
                </div>
              </motion.button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
