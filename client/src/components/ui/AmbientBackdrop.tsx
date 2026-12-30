import { useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

type AmbientBackdropProps = {
  routeKey: string
  paused?: boolean
}

type AmbientZone = {
  key: string
  src: string
  mono: boolean
  isHero: boolean
  position: string
}

function smoothstep(t: number): number {
  const c = t <= 0 ? 0 : t >= 1 ? 1 : t
  return c * c * (3 - 2 * c)
}

export default function AmbientBackdrop({ routeKey, paused = false }: AmbientBackdropProps) {
  const reduced = Boolean(useReducedMotion())
  const [zones, setZones] = useState<AmbientZone[]>([])
  const layerRefs = useRef<Array<HTMLDivElement | null>>([])
  const zoneElsRef = useRef<HTMLElement[]>([])

  useLayoutEffect(() => {
    if (reduced) {
      zoneElsRef.current = []
      setZones([])
      delete document.documentElement.dataset.ambLive
      return
    }

    const scanZones = () => {
      const main = document.querySelector('main')
      if (!main) return

      const nodes = Array.from(main.querySelectorAll<HTMLElement>('[data-ambient-zone]'))
      const nextEls: HTMLElement[] = []
      const nextZones: AmbientZone[] = []

      nodes.forEach((el, idx) => {
        const src = el.dataset.ambientSrc
        if (!src) return
        nextEls.push(el)
        nextZones.push({
          key: `${routeKey}-${idx}-${src}`,
          src,
          mono: el.dataset.ambientMono === 'true',
          isHero: el.dataset.ambientHero === 'true',
          position: el.dataset.ambientPosition ?? '50% 50%',
        })
      })

      zoneElsRef.current = nextEls
      setZones((prev) => {
        if (
          prev.length === nextZones.length &&
          prev.every(
            (z, i) =>
              z.key === nextZones[i].key &&
              z.mono === nextZones[i].mono &&
              z.isHero === nextZones[i].isHero,
          )
        ) {
          return prev
        }
        return nextZones
      })
    }

    scanZones()

    const main = document.querySelector('main')
    if (!main) return
    const observer = new MutationObserver(() => {
      scanZones()
    })
    observer.observe(main, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-ambient-src', 'data-ambient-mono', 'data-ambient-position'],
    })
    return () => observer.disconnect()
  }, [routeKey, reduced])

  useLayoutEffect(() => {
    if (reduced || zones.length === 0) {
      delete document.documentElement.dataset.ambLive
      return
    }

    layerRefs.current.length = zones.length
    const count = zones.length
    const anchorScrollY = new Float64Array(count)
    const opacities = new Float64Array(count)

    let lastWidth = window.innerWidth
    let stableVh = window.innerHeight || 900

    const measureAnchors = () => {
      const vh = stableVh
      const scrollY = window.scrollY
      const els = zoneElsRef.current

      for (let i = 0; i < count; i++) {
        const el = els[i]
        if (!el || zones[i].isHero) {
          anchorScrollY[i] = 0
          continue
        }
        const rect = el.getBoundingClientRect()
        const docCenter = scrollY + rect.top + rect.height * 0.5
        anchorScrollY[i] = Math.max(0, docCenter - vh * 0.5)
      }

      for (let i = 1; i < count; i++) {
        if (anchorScrollY[i] < anchorScrollY[i - 1] + 1) {
          anchorScrollY[i] = anchorScrollY[i - 1] + 1
        }
      }
    }

    const updateOpacities = () => {
      const y = window.scrollY
      const vh = window.innerHeight || 900

      opacities.fill(0)

      if (count === 1) {
        const fadeStart = anchorScrollY[0] + vh * 0.08
        opacities[0] = y <= fadeStart ? 1 : 1 - smoothstep((y - fadeStart) / vh)
      } else if (y <= anchorScrollY[0]) {
        opacities[0] = 1
      } else if (y > anchorScrollY[count - 1]) {
        const fadeStart = anchorScrollY[count - 1] + vh * 0.08
        opacities[count - 1] = y <= fadeStart ? 1 : 1 - smoothstep((y - fadeStart) / vh)
      } else {
        for (let i = 0; i < count - 1; i++) {
          const s0 = anchorScrollY[i]
          const s1 = anchorScrollY[i + 1]
          if (y <= s1) {
            const span = Math.max(1, s1 - s0)
            const w = Math.min(vh, span)
            const mid = (s0 + s1) * 0.5
            const a = mid - w * 0.5
            const p = smoothstep((y - a) / w)
            opacities[i] = 1 - p
            opacities[i + 1] = p
            break
          }
        }
      }

      for (let i = 0; i < count; i++) {
        const layerEl = layerRefs.current[i]
        if (!layerEl) continue
        const val = opacities[i]
        if (val <= 0.001) {
          layerEl.style.opacity = '0'
          layerEl.style.visibility = 'hidden'
        } else {
          layerEl.style.visibility = 'visible'
          layerEl.style.opacity = val >= 0.999 ? '1' : val.toFixed(3)
        }
      }
    }

    measureAnchors()
    updateOpacities()

    if (zones.some((z) => z.isHero)) {
      document.documentElement.dataset.ambLive = 'true'
    } else {
      delete document.documentElement.dataset.ambLive
    }

    let rafId = 0
    const onScroll = () => {
      if (rafId !== 0) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        updateOpacities()
      })
    }

    const onResize = () => {
      if (window.innerWidth === lastWidth) return
      lastWidth = window.innerWidth
      stableVh = window.innerHeight || 900
      measureAnchors()
      updateOpacities()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    const main = document.querySelector('main')
    let resizeObserver: ResizeObserver | null = null
    if (main && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        measureAnchors()
        updateOpacities()
      })
      resizeObserver.observe(main)
    }

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      resizeObserver?.disconnect()
      delete document.documentElement.dataset.ambLive
    }
  }, [zones, reduced])

  return (
    <div
      aria-hidden="true"
      className="amb-stack"
      style={paused ? { display: 'none' } : undefined}
    >
      {zones.map((zone, idx) => (
        <div
          key={zone.key}
          ref={(el) => {
            layerRefs.current[idx] = el
          }}
          style={{ opacity: 0, visibility: 'hidden' }}
          className={`amb-layer${zone.isHero ? ' amb-hero' : ''}${zone.mono ? ' amb-mono' : ''}`}
        >
          <img
            src={zone.src}
            alt=""
            decoding="async"
            style={{ objectPosition: zone.position }}
          />
        </div>
      ))}
    </div>
  )
}
