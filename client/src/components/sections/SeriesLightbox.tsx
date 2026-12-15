import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type PanInfo,
} from 'framer-motion'
import { EASE_OUT } from '@/constants'
import type { GalleryPhoto } from '@/types'
import { pad2 } from '@/utils'

type SeriesLightboxProps = {
  isOpen: boolean
  photos: GalleryPhoto[]
  initialIndex: number
  title: string
  onClose: () => void
}

const slideVariants = {
  enter: ({ dir, reduced }: { dir: number; reduced: boolean }) =>
    reduced ? { opacity: 0 } : { opacity: 0, x: dir * 32, scale: 0.99 },
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: ({ dir, reduced }: { dir: number; reduced: boolean }) =>
    reduced ? { opacity: 0 } : { opacity: 0, x: dir * -32, scale: 0.99 },
}

export default function SeriesLightbox({
  isOpen,
  photos,
  initialIndex,
  title,
  onClose,
}: SeriesLightboxProps) {
  const reduced = Boolean(useReducedMotion())
  const [index, setIndex] = useState(initialIndex)
  const [direction, setDirection] = useState(1)
  const dragX = useMotionValue(0)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (isOpen) {
      setIndex(Math.min(Math.max(0, initialIndex), Math.max(0, photos.length - 1)))
      setDirection(1)
      dragX.set(0)
      previousFocusRef.current = document.activeElement as HTMLElement | null
      requestAnimationFrame(() => closeBtnRef.current?.focus())
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus()
      previousFocusRef.current = null
    }
  }, [isOpen, initialIndex, photos.length, dragX])

  const goTo = useCallback(
    (nextIdx: number, dir?: number) => {
      const len = photos.length
      if (len === 0) return
      const wrapped = (nextIdx + len) % len
      setDirection(dir ?? (nextIdx >= index ? 1 : -1))
      setIndex(wrapped)
    },
    [photos.length, index],
  )

  const prev = useCallback(() => goTo(index - 1, -1), [goTo, index])
  const next = useCallback(() => goTo(index + 1, 1), [goTo, index])

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prev()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose, next, prev])

  useEffect(() => {
    if (!isOpen || photos.length === 0) return
    ;[-1, 1].forEach((offset) => {
      const neighbor = photos[(index + offset + photos.length) % photos.length]
      if (neighbor) new Image().src = neighbor.src
    })
  }, [isOpen, index, photos])

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipedLeft = info.offset.x < -50 || info.velocity.x < -320
    const swipedRight = info.offset.x > 50 || info.velocity.x > 320

    if (swipedLeft) {
      next()
      dragX.set(0)
    } else if (swipedRight) {
      prev()
      dragX.set(0)
    } else {
      animate(dragX, 0, {
        type: 'spring',
        duration: reduced ? 0.14 : 0.32,
        bounce: reduced ? 0 : 0.15,
        velocity: info.velocity.x,
      })
    }
  }

  const activePhoto = photos[index] ?? photos[0]

  return (
    <AnimatePresence>
      {isOpen && activePhoto && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} lightbox`}
          initial={{ opacity: 0, pointerEvents: 'auto' as const }}
          animate={{
            opacity: 1,
            pointerEvents: 'auto' as const,
            transition: { duration: reduced ? 0.14 : 0.24, ease: EASE_OUT },
          }}
          exit={{
            opacity: 0,
            pointerEvents: 'none' as const,
            transition: { duration: reduced ? 0.12 : 0.18, ease: EASE_OUT },
          }}
          className="fixed inset-0 z-50 flex h-dvh flex-col justify-between bg-canvas/95 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-[calc(1.25rem+env(safe-area-inset-top,0px))] backdrop-blur-xl md:p-10"
        >
          {/* Чистая верхняя строка без рамок и линий */}
          <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between gap-4">
            <h3 className="truncate font-display text-sm font-extralight uppercase tracking-[0.2em] text-white md:text-base">
              {title}
            </h3>

            <div className="flex items-center gap-6">
              <div className="eyebrow text-white/75" aria-live="polite">
                <span>{pad2(index + 1)}</span>
                <span className="mx-2 text-white/35">/</span>
                <span className="text-white/50">{pad2(photos.length)}</span>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close lightbox"
                className="eyebrow pressable inline-flex min-h-[44px] items-center gap-2 text-white/80 hover:text-white"
              >
                <span>Close</span>
                <span aria-hidden="true" className="text-lg leading-none">
                  ×
                </span>
              </button>
            </div>
          </div>

          {/* 1:1 свайпаемое фото */}
          <div className="relative mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 items-center justify-center py-4 md:py-6">
            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              dragMomentum={false}
              style={{ x: dragX }}
              onDragEnd={handleDragEnd}
              className="relative flex h-full w-full cursor-grab touch-pan-y items-center justify-center active:cursor-grabbing"
            >
              <AnimatePresence mode="popLayout" initial={false} custom={{ dir: direction, reduced }}>
                <motion.figure
                  key={activePhoto.id}
                  custom={{ dir: direction, reduced }}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: reduced ? 0.14 : 0.26, ease: EASE_OUT }}
                  className="flex h-full w-full items-center justify-center"
                >
                  <img
                    src={activePhoto.src}
                    alt={activePhoto.alt}
                    draggable={false}
                    className={`max-h-full max-w-full select-none rounded-none object-contain ${
                      activePhoto.mono ? 'grayscale' : ''
                    }`}
                  />
                </motion.figure>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Нижняя строка без линий и квадратных рамок */}
          <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-sans text-sm font-light text-white">{activePhoto.title}</p>
                <p className="font-sans text-xs font-light text-white/50">
                  {activePhoto.seriesTag}
                </p>
              </div>

              <div className="flex items-center gap-4 md:hidden">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous photo"
                  className="pressable inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-lg text-white/80 hover:text-white"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next photo"
                  className="pressable inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-lg text-white/80 hover:text-white"
                >
                  →
                </button>
              </div>
            </div>

            <div className="scrollbar-none flex items-center gap-2.5 overflow-x-auto py-1">
              {photos.map((photo, idx) => {
                const isCurrent = idx === index
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-label={`View ${photo.title}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`pressable relative h-12 w-9 shrink-0 overflow-hidden rounded-none transition-opacity duration-200 ${
                      isCurrent ? 'opacity-100' : 'opacity-35 hover:opacity-75'
                    }`}
                  >
                    <img
                      src={photo.thumb}
                      alt=""
                      className={`h-full w-full object-cover ${photo.mono ? 'grayscale' : ''}`}
                    />
                  </button>
                )
              })}
            </div>

            <div className="hidden items-center gap-6 md:flex">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous photo"
                className="eyebrow pressable inline-flex min-h-[44px] items-center gap-2 text-white/70 hover:text-white"
              >
                <span aria-hidden="true">←</span>
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next photo"
                className="eyebrow pressable inline-flex min-h-[44px] items-center gap-2 text-white/70 hover:text-white"
              >
                <span>Next</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
