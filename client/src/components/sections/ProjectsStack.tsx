import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { SECTION_IDS } from '@/constants'
import { usePortfolioContent } from '@/hooks/usePortfolioContent'
import type { FeaturedSeries } from '@/types'

type ProjectsStackProps = {
  onOpenSeries: (series: FeaturedSeries) => void
}

function SeriesBand({
  series,
  isAmbientAnchor,
  isLast,
  onOpen,
}: {
  series: FeaturedSeries
  isAmbientAnchor: boolean
  isLast: boolean
  onOpen: () => void
}) {
  const reduced = Boolean(useReducedMotion())
  const bandRef = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ['start end', 'end start'],
  })

  // Глубокий оконный параллакс в стиле timtadder.com/projects (~520px хода на десктопе)
  const parallaxY = useTransform(scrollYProgress, [0, 1], ['-19%', '19%'])
  const titleY = useTransform(scrollYProgress, [0, 1], ['32px', '-32px'])

  return (
    <article
      ref={bandRef}
      data-ambient-zone={isAmbientAnchor ? 'true' : undefined}
      data-ambient-src={isAmbientAnchor ? series.cover : undefined}
      data-ambient-mono={isAmbientAnchor && series.mono ? 'true' : undefined}
      data-ambient-position={isAmbientAnchor ? (series.position ?? '50% 50%') : undefined}
      className="group relative h-[72svh] min-h-[460px] w-full overflow-hidden rounded-none bg-canvas md:h-[92svh]"
    >
      <motion.div
        style={reduced ? undefined : { y: parallaxY }}
        className="pointer-events-none absolute inset-x-0 -bottom-[34%] -top-[34%] will-change-transform"
      >
        {series.cover && (
          <img
            src={series.cover}
            srcSet={series.coverSrcSet}
            sizes="100vw"
            alt={series.title}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: series.position ?? '50% 50%' }}
            className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
              series.mono ? 'grayscale' : ''
            }`}
          />
        )}
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#0D0D0D]/30 transition-colors duration-500 group-hover:bg-[#0D0D0D]/20"
      />

      {isLast && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0D0D0D]/70"
        />
      )}

      {/* Бесшовный кликабельный слой с встречным ходом типографики */}
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${series.title} series`}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center focus-visible:outline-offset-[-6px] md:px-12"
      >
        <motion.div
          style={reduced ? undefined : { y: titleY }}
          className="max-w-6xl"
        >
          <h2 className="text-balance font-serif text-[clamp(1.85rem,7.2vw,6rem)] font-semibold uppercase leading-[1.136] tracking-normal text-paper">
            {series.title}
          </h2>
          <p className="mx-auto mt-2 max-w-xl font-sans text-xs font-normal leading-relaxed text-paper/85 md:text-sm">
            {series.subtitle}
          </p>
        </motion.div>
      </button>
    </article>
  )
}

export default function ProjectsStack({ onOpenSeries }: ProjectsStackProps) {
  const { series } = usePortfolioContent()

  return (
    <section id={SECTION_IDS.projects} aria-label="Photography series" className="w-full">
      {series.map((item, idx) => (
        <SeriesBand
          key={item.id}
          series={item}
          isAmbientAnchor={idx === 0 || idx === series.length - 1}
          isLast={idx === series.length - 1}
          onOpen={() => onOpenSeries(item)}
        />
      ))}
    </section>
  )
}
