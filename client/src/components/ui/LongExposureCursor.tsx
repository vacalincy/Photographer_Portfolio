import { useEffect, useMemo, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { EASE_OUT } from '@/constants'

function buildDotRing(count: number, radius: number, center = 32) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2
    return {
      cx: Number((center + Math.cos(angle) * radius).toFixed(2)),
      cy: Number((center + Math.sin(angle) * radius).toFixed(2)),
    }
  })
}

/**
 * Концентрический курсор из двух вращающихся колец из редких точек с мягкой пульсацией (в стиле kate.fm).
 */
export default function LongExposureCursor() {
  const reduced = Boolean(useReducedMotion())
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [interactive, setInteractive] = useState(false)
  const [overTextField, setOverTextField] = useState(false)
  const [pressed, setPressed] = useState(false)

  const mouseX = useMotionValue(-100)
  const mouseY = useMotionValue(-100)

  const outerX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.28 })
  const outerY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.28 })
  const innerX = useSpring(mouseX, { stiffness: 520, damping: 34, mass: 0.18 })
  const innerY = useSpring(mouseY, { stiffness: 520, damping: 34, mass: 0.18 })

  const outerDots = useMemo(() => buildDotRing(120, 29.5), [])
  const innerDots = useMemo(() => buildDotRing(90, 22), [])

  useEffect(() => {
    if (reduced) {
      setEnabled(false)
      return
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setEnabled(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [reduced])

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('custom-cursor-active')
      return
    }

    document.body.classList.add('custom-cursor-active')

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
      setVisible((v) => (v ? v : true))

      const target = e.target as HTMLElement | null
      const isText = Boolean(target?.closest('input, textarea, select, [contenteditable="true"]'))
      setOverTextField(isText)
      setInteractive(
        !isText && Boolean(target?.closest('a, button, [role="button"], label')),
      )
    }

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') setPressed(true)
    }

    const onUp = () => setPressed(false)
    const onLeave = () => setVisible(false)
    const onEnter = () => setVisible(true)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    document.documentElement.addEventListener('mouseenter', onEnter)

    return () => {
      document.body.classList.remove('custom-cursor-active')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      document.documentElement.removeEventListener('mouseenter', onEnter)
    }
  }, [enabled, mouseX, mouseY])

  if (!enabled) return null

  const scale = pressed ? 0.84 : overTextField ? 0.6 : interactive ? 1.5 : 1

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Лёгкий светлый frosted-диск строго внутри внутреннего кольца (26px = 22/32 * 38px) */}
      <motion.div
        style={{
          x: innerX,
          y: innerY,
          width: 26,
          height: 26,
          marginLeft: -13,
          marginTop: -13,
        }}
        animate={{
          opacity: visible ? (interactive ? 1 : 0.85) : 0,
          scale,
        }}
        transition={{ duration: 0.22, ease: EASE_OUT }}
        className="fixed left-0 top-0 will-change-transform"
      >
        <div className="kate-cursor-pulse h-full w-full rounded-full bg-paper/[0.07] shadow-[inset_0_0_10px_rgba(244,244,242,0.1)] backdrop-blur-[6px]" />
      </motion.div>

      {/* Внешнее вращающееся кольцо из 120 микро-точек */}
      <motion.div
        style={{
          x: outerX,
          y: outerY,
          width: 38,
          height: 38,
          marginLeft: -19,
          marginTop: -19,
        }}
        animate={{
          opacity: visible ? (interactive ? 0.95 : 0.7) : 0,
          scale,
        }}
        transition={{ duration: 0.22, ease: EASE_OUT }}
        className="fixed left-0 top-0 mix-blend-difference will-change-transform"
      >
        <div className="kate-cursor-pulse h-full w-full">
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="kate-cursor-spin-cw h-full w-full"
          >
            {outerDots.map((dot, idx) => (
              <circle key={idx} cx={dot.cx} cy={dot.cy} r="0.34" fill="#F4F4F2" />
            ))}
          </svg>
        </div>
      </motion.div>

      {/* Внутреннее встречно-вращающееся кольцо из 90 микро-точек */}
      <motion.div
        style={{
          x: innerX,
          y: innerY,
          width: 38,
          height: 38,
          marginLeft: -19,
          marginTop: -19,
        }}
        animate={{
          opacity: visible ? 0.95 : 0,
          scale,
        }}
        transition={{ duration: 0.22, ease: EASE_OUT }}
        className="fixed left-0 top-0 mix-blend-difference will-change-transform"
      >
        <div className="kate-cursor-pulse h-full w-full">
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="kate-cursor-spin-ccw h-full w-full"
          >
            {innerDots.map((dot, idx) => (
              <circle key={idx} cx={dot.cx} cy={dot.cy} r="0.36" fill="#F4F4F2" />
            ))}
          </svg>
        </div>
      </motion.div>
    </div>
  )
}
