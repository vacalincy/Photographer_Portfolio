import { motion, useReducedMotion } from 'framer-motion'
import { EASE_OUT, PROCESS_STEPS, SECTION_IDS } from '@/constants'

const STEP_DELAYS = [0, 0.06, 0.12] as const

export default function Process() {
  const reduced = Boolean(useReducedMotion())

  const reveal = (delay = 0) =>
    reduced
      ? {
          initial: { opacity: 0 },
          whileInView: { opacity: 1 },
          viewport: { once: true, amount: 0.08 },
          transition: { duration: 0.2 },
        }
      : {
          initial: { opacity: 0, y: 14 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.08 },
          transition: { duration: 0.48, delay, ease: EASE_OUT },
        }

  return (
    <section
      id={SECTION_IDS.process}
      aria-labelledby="process-heading"
      className="scroll-mt-24 bg-canvas px-6 py-24 text-paper md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="text-center">
          <motion.h2
            id="process-heading"
            {...reveal(0)}
            className="font-display text-[clamp(1.75rem,3.6vw,3rem)] font-extralight uppercase tracking-[0.22em] text-paper"
          >
            - The Process -
          </motion.h2>
          <motion.p
            {...reveal(0.05)}
            className="mx-auto mt-3 max-w-lg font-sans text-sm font-light text-paper/55 md:text-base"
          >
            Every session and travel request is discussed personally — no fixed packages.
          </motion.p>
        </div>

        <ol className="mt-16 grid gap-12 md:mt-20 md:grid-cols-3 md:gap-14">
          {PROCESS_STEPS.map((step, idx) => (
            <motion.li
              key={step.number}
              {...reveal(STEP_DELAYS[idx] ?? 0)}
              className="flex flex-col"
            >
              <span className="font-display text-3xl font-extralight tracking-[0.12em] text-paper/25 md:text-4xl">
                {step.number}
              </span>

              <h3 className="mt-5 font-display text-xl font-light uppercase tracking-[0.14em] text-paper md:text-2xl">
                {step.title}
              </h3>

              <p className="mt-4 font-sans text-sm font-light leading-relaxed text-paper/65 md:text-base">
                {step.description}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
