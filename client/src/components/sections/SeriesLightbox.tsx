import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { EASE_OUT } from '@/constants'
import type { GalleryPhoto } from '@/types'

type SeriesLightboxProps = {
  isOpen: boolean
  photos: GalleryPhoto[]
  initialIndex: number
  title: string
  onClose: () => void
}

type ViewportSize = {
  vw: number
  vh: number
}

type CardBox = {
  width: number
  height: number
}

// Кэш реальных пропорций (naturalWidth / naturalHeight), чтобы центральный кадр никогда не обрезался
const aspectCache = new Map<string, number>()

function getViewport(): ViewportSize {
  if (typeof window === 'undefined') return { vw: 1440, vh: 900 }
  return { vw: window.innerWidth, vh: window.innerHeight }
}

/**
 * Полный размер кадра в центре (0px обрезки, родные пропорции) с балансом оптической площади.
 */
function getFullPhotoBox(ratio: number, { vw, vh }: ViewportSize): CardBox {
  const safeRatio = Number.isFinite(ratio) && ratio > 0.2 ? ratio : 0.75
  const isMobile = vw < 640
  const maxH = Math.min(vh * (isMobile ? 0.68 : 0.78), 1600)
  const maxW = Math.min(vw * (isMobile ? 0.84 : 0.76), 1900)

  const targetArea = maxH * 0.75 * maxH
  const rawW = Math.sqrt(targetArea * safeRatio)
  const rawH = Math.sqrt(targetArea / safeRatio)

  const fit = Math.min(1, maxH / rawH, maxW / rawW)
  return {
    width: Math.round(rawW * fit),
    height: Math.round(rawH * fit),
  }
}

/**
 * Плавная кривая раскрытия рамки из бокового формата веера (|r| >= 1) в полный родной формат (r = 0).
 * Основное раскрытие вширь происходит после выхода карточки на передний план (|r| < 0.5).
 */
function getMorphFactor(absR: number): number {
  if (absR >= 1) return 0
  if (absR <= 0) return 1
  return Math.pow(1 - absR, 1.45)
}

function computeSideTierScale(absR: number): number {
  if (absR <= 1) return 1
  if (absR <= 2) return 1 - (absR - 1) * 0.13
  if (absR <= 3) return 0.87 - (absR - 2) * 0.11
  if (absR <= 4) return 0.76 - (absR - 3) * 0.09
  if (absR <= 5) return 0.67 - (absR - 4) * 0.08
  return Math.max(0.46, 0.59 - (absR - 5) * 0.07)
}

function computeShadeOpacity(r: number): number {
  const abs = Math.abs(r)
  if (abs <= 1) return abs * 0.34
  if (abs <= 2) return 0.34 + (abs - 1) * 0.16
  if (abs <= 3) return 0.5 + (abs - 2) * 0.13
  if (abs <= 4) return 0.63 + (abs - 3) * 0.1
  if (abs <= 5) return 0.73 + (abs - 4) * 0.08
  return Math.min(0.88, 0.81 + (abs - 5) * 0.05)
}

function computeCardOpacity(r: number): number {
  const abs = Math.abs(r)
  if (abs <= 6.6) return 1
  if (abs >= 7.6) return 0
  return 1 - (abs - 6.6)
}

type CarouselCardProps = {
  slot: number
  photo: GalleryPhoto
  fullBox: CardBox
  sideBox: CardBox
  trackPos: MotionValue<number>
  getFullWidthAtSlot: (slot: number) => number
  onAspectDetected: (src: string, w: number, h: number) => void
  onSelect: (slot: number) => void
}

function CarouselCard({
  slot,
  photo,
  fullBox,
  sideBox,
  trackPos,
  getFullWidthAtSlot,
  onAspectDetected,
  onSelect,
}: CarouselCardProps) {
  const rel = useTransform(trackPos, (pos) => slot - pos)

  // Плавный морфинг рамки: сбоку (|r| >= 1) все карточки строго единого размера sideBox, в центре (r = 0) — полный родной формат fullBox
  const width = useTransform(rel, (r) => {
    const m = getMorphFactor(Math.abs(r))
    return sideBox.width + m * (fullBox.width - sideBox.width)
  })

  const height = useTransform(rel, (r) => {
    const m = getMorphFactor(Math.abs(r))
    return sideBox.height + m * (fullBox.height - sideBox.height)
  })

  // Масштаб ступеней лесенки для дальних боковых карточек (1.0 -> 0.85 -> 0.72)
  const scale = useTransform(rel, (r) => computeSideTierScale(Math.abs(r)))

  const x = useTransform(trackPos, (pos) => {
    const r = slot - pos
    const absR = Math.abs(r)
    if (absR < 1e-4) return 0
    const sign = r < 0 ? -1 : 1

    // Непрерывная полуширина текущего центрального кадра (чтобы веер мягко раздвигался под широкое фото и собирался под узкое)
    const k = Math.floor(pos)
    const f = pos - k
    const centerFullW =
      (1 - f) * getFullWidthAtSlot(k) + f * getFullWidthAtSlot(k + 1)

    // Позиция первой ступени веера (|r| = 1): аккуратный вылет и нахлёст за центральный кадр
    const restX1 = centerFullW * 0.5 + sideBox.width * 0.2

    if (absR <= 1) {
      // В точке смены слоя (pos = k + 0.5, |r| = 0.5) разводим две карточки ровно за сумму их текущих полуширин
      const mHalf = getMorphFactor(0.5)
      const wHalfA = sideBox.width + mHalf * (getFullWidthAtSlot(k) - sideBox.width)
      const wHalfB =
        sideBox.width + mHalf * (getFullWidthAtSlot(k + 1) - sideBox.width)
      const neededMidX = 0.515 * 0.5 * (wHalfA + wHalfB)
      const extraArc = Math.max(0.06 * sideBox.width, neededMidX - 0.5 * restX1)

      return sign * (restX1 * absR + extraArc * 4 * absR * (1 - absR))
    }

    if (absR <= 2) {
      return sign * (restX1 + (absR - 1) * sideBox.width * 0.48)
    }
    if (absR <= 3) {
      return sign * (restX1 + sideBox.width * (0.48 + (absR - 2) * 0.42))
    }
    if (absR <= 4) {
      return sign * (restX1 + sideBox.width * (0.9 + (absR - 3) * 0.36))
    }
    if (absR <= 5) {
      return sign * (restX1 + sideBox.width * (1.26 + (absR - 4) * 0.31))
    }
    return sign * (restX1 + sideBox.width * (1.57 + (absR - 5) * 0.27))
  })

  const opacity = useTransform(rel, computeCardOpacity)
  const shadeOpacity = useTransform(rel, computeShadeOpacity)
  const zIndex = useTransform(rel, (r) => Math.round(200 - Math.abs(r) * 30))

  return (
    <motion.div
      style={{
        width,
        height,
        x,
        scale,
        opacity,
        zIndex,
      }}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(slot)
      }}
      className="absolute cursor-pointer overflow-hidden rounded-[8px] bg-[#141414] shadow-[0_32px_90px_rgba(0,0,0,0.72)] will-change-transform"
    >
      <img
        src={photo.src}
        alt={photo.alt}
        draggable={false}
        onLoad={(e) => {
          const el = e.currentTarget
          if (el.naturalWidth > 0 && el.naturalHeight > 0) {
            onAspectDetected(photo.src, el.naturalWidth, el.naturalHeight)
          }
        }}
        style={{ objectPosition: photo.position ?? '50% 50%' }}
        className={`h-full w-full select-none object-cover ${
          photo.mono ? 'grayscale' : ''
        }`}
      />
      <motion.div
        aria-hidden="true"
        style={{ opacity: shadeOpacity }}
        className="pointer-events-none absolute inset-0 bg-[#0D0D0D]"
      />
    </motion.div>
  )
}

export default function SeriesLightbox({
  isOpen,
  photos,
  initialIndex,
  title,
  onClose,
}: SeriesLightboxProps) {
  const reduced = Boolean(useReducedMotion())
  const [windowCenter, setWindowCenter] = useState(initialIndex)
  const [backdropSlot, setBackdropSlot] = useState(initialIndex)
  const [viewport, setViewport] = useState<ViewportSize>(getViewport)
  const [aspectVersion, setAspectVersion] = useState(0)

  const trackPos = useMotionValue(initialIndex)
  const targetPosRef = useRef(initialIndex)
  const windowCenterRef = useRef(initialIndex)
  const animControlsRef = useRef<ReturnType<typeof animate> | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const wheelAccumRef = useRef(0)
  const wheelLockUntilRef = useRef(0)

  const pointerRef = useRef<{
    active: boolean
    dragging: boolean
    pointerId: number
    startX: number
    startTrackPos: number
    lastX: number
    lastTime: number
    velocityPx: number
  }>({
    active: false,
    dragging: false,
    pointerId: -1,
    startX: 0,
    startTrackPos: 0,
    lastX: 0,
    lastTime: 0,
    velocityPx: 0,
  })
  const suppressClickRef = useRef(false)

  const recordAspect = useCallback((src: string, w: number, h: number) => {
    if (w <= 0 || h <= 0) return
    const ratio = w / h
    const prev = aspectCache.get(src)
    if (prev !== undefined && Math.abs(prev - ratio) < 0.005) return
    aspectCache.set(src, ratio)
    setAspectVersion((v) => v + 1)
  }, [])

  useEffect(() => {
    photos.forEach((photo) => {
      if (aspectCache.has(photo.src)) return
      const img = new Image()
      img.src = photo.src
      if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
        aspectCache.set(photo.src, img.naturalWidth / img.naturalHeight)
      } else {
        img.onload = () => {
          recordAspect(photo.src, img.naturalWidth, img.naturalHeight)
        }
      }
    })
    setAspectVersion((v) => v + 1)
  }, [photos, recordAspect])

  useEffect(() => {
    const syncViewport = () => setViewport(getViewport())
    syncViewport()
    window.addEventListener('resize', syncViewport)
    return () => window.removeEventListener('resize', syncViewport)
  }, [])

  const len = photos.length

  const fullBoxes = useMemo(() => {
    void aspectVersion
    return photos.map((photo) => {
      const ratio = aspectCache.get(photo.src) ?? 0.75
      return getFullPhotoBox(ratio, viewport)
    })
  }, [photos, viewport, aspectVersion])

  // Единый размер всех боковых карточек веера: масштабируется вместе с экраном (вплоть до 4K) и всегда ниже центрального кадра
  const sideBox = useMemo<CardBox>(() => {
    const maxPortraitH = Math.min(viewport.vh * 0.78, 1600)
    const minCenterH =
      fullBoxes.length > 0
        ? Math.min(...fullBoxes.map((b) => b.height))
        : maxPortraitH * 0.72
    const height = Math.round(
      Math.max(220, Math.min(maxPortraitH * 0.72, minCenterH * 0.88)),
    )
    const width = Math.round(height * 0.76)
    return { width, height }
  }, [fullBoxes, viewport.vh])

  const getFullBoxForSlot = useCallback(
    (slot: number): CardBox => {
      if (len === 0) return { width: 480, height: 640 }
      const idx = ((slot % len) + len) % len
      return fullBoxes[idx] ?? { width: 480, height: 640 }
    },
    [len, fullBoxes],
  )

  const getFullWidthAtSlot = useCallback(
    (slot: number): number => getFullBoxForSlot(slot).width,
    [getFullBoxForSlot],
  )

  const dragStepPx = useMemo(
    () => Math.max(180, Math.round(sideBox.width * 0.95)),
    [sideBox.width],
  )

  useEffect(() => {
    const unsub = trackPos.on('change', (latest) => {
      if (Math.abs(latest - windowCenterRef.current) >= 2) {
        const rounded = Math.round(latest)
        windowCenterRef.current = rounded
        setWindowCenter(rounded)
        setBackdropSlot(rounded)
      }
    })
    return unsub
  }, [trackPos])

  useEffect(() => {
    if (isOpen) {
      const clamped = Math.min(
        Math.max(0, initialIndex),
        Math.max(0, photos.length - 1),
      )
      animControlsRef.current?.stop()
      targetPosRef.current = clamped
      windowCenterRef.current = clamped
      trackPos.set(clamped)
      setWindowCenter(clamped)
      setBackdropSlot(clamped)
      previousFocusRef.current = document.activeElement as HTMLElement | null
      requestAnimationFrame(() => closeBtnRef.current?.focus())
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus()
      previousFocusRef.current = null
    }
  }, [isOpen, initialIndex, photos.length, trackPos])

  const syncWindowCenter = useCallback((slot: number) => {
    if (windowCenterRef.current !== slot) {
      windowCenterRef.current = slot
      setWindowCenter(slot)
    }
  }, [])

  const goToSlot = useCallback(
    (nextSlot: number, fromDrag = false) => {
      if (photos.length === 0) return
      animControlsRef.current?.stop()
      targetPosRef.current = nextSlot
      setBackdropSlot(nextSlot)

      if (Math.abs(nextSlot - windowCenterRef.current) >= 2) {
        syncWindowCenter(nextSlot)
      }

      if (reduced) {
        trackPos.set(nextSlot)
        syncWindowCenter(nextSlot)
        return
      }

      const distance = Math.abs(nextSlot - trackPos.get())
      const baseDuration = fromDrag ? 0.66 : 0.82
      const duration = Math.min(
        1.12,
        Math.max(0.52, baseDuration * Math.pow(Math.max(distance, 0.45), 0.32)),
      )

      animControlsRef.current = animate(trackPos, nextSlot, {
        duration,
        ease: fromDrag ? [0.25, 0.9, 0.32, 1] : [0.36, 0.06, 0.18, 1],
        onComplete: () => {
          syncWindowCenter(nextSlot)
        },
      })
    },
    [photos.length, trackPos, reduced, syncWindowCenter],
  )

  const shiftBy = useCallback(
    (delta: number) => {
      goToSlot(targetPosRef.current + delta)
    },
    [goToSlot],
  )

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
        shiftBy(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        shiftBy(-1)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose, shiftBy])

  const activeIndex = len > 0 ? ((backdropSlot % len) + len) % len : 0
  const activePhoto = photos[activeIndex] ?? photos[0]

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    animControlsRef.current?.stop()
    suppressClickRef.current = false
    const now = performance.now()
    pointerRef.current = {
      active: true,
      dragging: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startTrackPos: trackPos.get(),
      lastX: e.clientX,
      lastTime: now,
      velocityPx: 0,
    }
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = pointerRef.current
    if (!state.active || e.pointerId !== state.pointerId) return

    const dxFromStart = e.clientX - state.startX
    if (!state.dragging && Math.abs(dxFromStart) > 5) {
      state.dragging = true
      suppressClickRef.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }

    if (!state.dragging) return

    const now = performance.now()
    const dt = Math.max(1, now - state.lastTime)
    const vx = ((e.clientX - state.lastX) / dt) * 1000
    state.velocityPx = state.velocityPx * 0.4 + vx * 0.6

    trackPos.set(state.startTrackPos - dxFromStart / dragStepPx)
    state.lastX = e.clientX
    state.lastTime = now
  }

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = pointerRef.current
    if (!state.active || e.pointerId !== state.pointerId) return
    state.active = false

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }

    if (!state.dragging) return
    state.dragging = false

    const currentPos = trackPos.get()
    const velocitySlots = -state.velocityPx / dragStepPx
    const projectedPos = currentPos + velocitySlots * 0.16
    let nextSlot = Math.round(projectedPos)

    const startRounded = Math.round(state.startTrackPos)
    if (nextSlot === startRounded && Math.abs(velocitySlots) > 1.15) {
      nextSlot = startRounded + (velocitySlots > 0 ? 1 : -1)
    }

    goToSlot(nextSlot, true)
  }

  const handleCardSelect = useCallback(
    (slot: number) => {
      if (suppressClickRef.current) return
      const currentTarget = Math.round(trackPos.get())
      if (slot !== currentTarget) {
        goToSlot(slot)
      }
    },
    [goToSlot, trackPos],
  )

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    const primaryDelta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    if (Math.abs(primaryDelta) < 4) return

    const now = performance.now()
    if (now < wheelLockUntilRef.current) return

    wheelAccumRef.current += primaryDelta
    if (Math.abs(wheelAccumRef.current) >= 48) {
      const step = wheelAccumRef.current > 0 ? 1 : -1
      wheelAccumRef.current = 0
      wheelLockUntilRef.current = now + 420
      shiftBy(step)
    }
  }

  const visibleSlots = (
    viewport.vw < 640
      ? [-3, -2, -1, 0, 1, 2, 3]
      : [-8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8]
  ).map((offset) => windowCenter + offset)

  return (
    <AnimatePresence>
      {isOpen && activePhoto && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} gallery`}
          initial={{ opacity: 0, pointerEvents: 'auto' as const }}
          animate={{
            opacity: 1,
            pointerEvents: 'auto' as const,
            transition: { duration: reduced ? 0.14 : 0.28, ease: EASE_OUT },
          }}
          exit={{
            opacity: 0,
            pointerEvents: 'none' as const,
            transition: { duration: reduced ? 0.12 : 0.2, ease: EASE_OUT },
          }}
          onClick={() => {
            if (!suppressClickRef.current) onClose()
          }}
          onWheel={handleWheel}
          className="fixed inset-0 z-50 flex h-dvh w-screen select-none items-center justify-center overflow-hidden bg-[#0D0D0D]"
        >
          {/* Ambient размытый фон в стиле всего сайта, перетекающий под цвет активного фото */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0D0D0D]"
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={activePhoto.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0.15 : 0.9, ease: EASE_OUT }}
                className="absolute inset-0"
              >
                <img
                  src={activePhoto.src}
                  alt=""
                  style={{
                    objectPosition: activePhoto.position ?? '50% 50%',
                    filter: activePhoto.mono
                      ? 'grayscale(1) brightness(0.78) blur(60px) saturate(0.9)'
                      : 'blur(60px) saturate(0.9)',
                    transform: 'scale(1.2)',
                  }}
                  className="h-full w-full object-cover"
                />
              </motion.div>
            </AnimatePresence>
            <div
              className="absolute inset-0"
              style={{
                background: 'rgba(13, 13, 13, 0.58)',
              }}
            />
          </div>

          {/* Минимальная кнопка закрытия × без текста */}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClose()
            }}
            aria-label="Close"
            className="pressable fixed right-5 top-[calc(1.25rem+env(safe-area-inset-top,0px))] z-40 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.08] text-xl font-light text-paper/85 backdrop-blur-md transition-colors duration-200 hover:bg-white/[0.16] hover:text-paper md:right-8 md:top-7"
          >
            <span aria-hidden="true" className="leading-none">
              ×
            </span>
          </button>

          {/* Ровный симметричный веер по бокам + раскрытие в полный формат в центре */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            className="relative z-10 flex h-full w-full cursor-grab touch-pan-y items-center justify-center active:cursor-grabbing"
          >
            {visibleSlots.map((slot) => {
              const photoIndex = ((slot % len) + len) % len
              const photo = photos[photoIndex]
              if (!photo) return null
              return (
                <CarouselCard
                  key={slot}
                  slot={slot}
                  photo={photo}
                  fullBox={getFullBoxForSlot(slot)}
                  sideBox={sideBox}
                  trackPos={trackPos}
                  getFullWidthAtSlot={getFullWidthAtSlot}
                  onAspectDetected={recordAspect}
                  onSelect={handleCardSelect}
                />
              )
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
