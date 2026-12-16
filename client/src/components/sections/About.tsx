import { motion, useReducedMotion } from 'framer-motion'
import { ABOUT_COPY, CONTACT, EASE_OUT, IMAGES, SECTION_IDS, SITE } from '@/constants'

export default function About() {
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
      id={SECTION_IDS.about}
      aria-labelledby="about-heading"
      className="scroll-mt-24 px-6 py-24 text-paper md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid items-center gap-12 md:grid-cols-12 md:gap-16">
          <motion.div {...reveal(0)} className="md:col-span-5">
            <div
              data-ambient-zone="true"
              data-ambient-src={IMAGES.gallery.portrait01.src}
              data-ambient-mono="true"
              className="aspect-[4/5] w-full overflow-hidden rounded-none bg-canvas/40"
            >
              <img
                src={IMAGES.gallery.portrait01.src}
                alt={`${SITE.name} — monochrome portrait study`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center grayscale"
              />
            </div>
          </motion.div>

          <div className="md:col-span-7">
            <motion.p
              {...reveal(0.02)}
              className="font-display text-xs font-light uppercase tracking-[0.26em] text-paper/55"
            >
              - About -
            </motion.p>

            <motion.h2
              id="about-heading"
              {...reveal(0.06)}
              className="mt-5 font-display text-[clamp(2rem,4.4vw,3.9rem)] font-extralight leading-[1.08] tracking-[0.06em] text-paper"
            >
              “{ABOUT_COPY.statement}”
            </motion.h2>

            <motion.p
              {...reveal(0.1)}
              className="mt-7 font-sans text-lg font-light text-paper/90 md:text-xl"
            >
              {ABOUT_COPY.lead}
            </motion.p>

            <div className="mt-7 grid gap-6 md:grid-cols-2 md:gap-10">
              {ABOUT_COPY.columns.map((text, idx) => (
                <motion.p
                  key={text}
                  {...reveal(0.14 + idx * 0.04)}
                  className="font-sans text-sm font-light leading-relaxed text-paper/65 md:text-base"
                >
                  {text}
                </motion.p>
              ))}
            </div>

            <motion.div
              {...reveal(0.2)}
              className="mt-10 flex flex-wrap gap-x-10 gap-y-4 font-sans text-sm font-light text-paper/75"
            >
              <div>
                <span className="block text-xs uppercase tracking-[0.16em] text-paper/40">
                  Instagram
                </span>
                <a
                  href={CONTACT.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-paper transition-opacity duration-200 hover:opacity-75"
                >
                  {CONTACT.instagram.handle} ↗
                </a>
              </div>
              <div>
                <span className="block text-xs uppercase tracking-[0.16em] text-paper/40">
                  Focus
                </span>
                <span className="mt-1 block text-paper">
                  Creative Portraits, Portraits &amp; Landscapes
                </span>
              </div>
              <div>
                <span className="block text-xs uppercase tracking-[0.16em] text-paper/40">
                  Pricing
                </span>
                <span className="mt-1 block text-paper">Discussed personally</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
