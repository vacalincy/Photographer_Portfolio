import { type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SplitText from "@/components/ui/SplitText";
import { EASE_OUT, IMAGES, SECTION_IDS, SITE } from "@/constants";
import { scrollToSection } from "@/utils";

type HighlightItem = {
  title: string;
  description: string;
  icon: ReactNode;
};

const HIGHLIGHTS: readonly HighlightItem[] = [
  {
    title: "Linz & Travel",
    description:
      "Based in Linz, Austria, available for travel commissions by arrangement.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-7 w-7 text-paper"
      >
        <path
          d="M12 21s-6.5-5.6-6.5-11.2a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle
          cx="12"
          cy="9.8"
          r="2.2"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    ),
  },
  {
    title: "Portrait Photography",
    description:
      "Portrait photography focused on individuality, personality, and genuine expression. From natural portraits to creative concepts.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-7 w-7 text-paper"
      >
        <path
          d="M12 3.5l2.1 5.4 5.4 2.1-5.4 2.1L12 18.5l-2.1-5.4L4.5 11l5.4-2.1L12 3.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: "Personal Approach",
    description:
      "Every session starts with your ideas - planned or spontaneous, relaxed and shaped around you.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-7 w-7 text-paper"
      >
        <circle cx="12" cy="8.5" r="3.2" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M5.5 19.5c.9-3.2 3.4-5 6.5-5s5.6 1.8 6.5 5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    title: "Personal Pricing",
    description:
      "No fixed packages. Every shoot, timeline and travel plan is discussed personally.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-7 w-7 text-paper"
      >
        <path
          d="M12.5 3.8H6.2A2.4 2.4 0 0 0 3.8 6.2v6.3a2.4 2.4 0 0 0 .7 1.7l6.3 6.3a2.2 2.2 0 0 0 3.1 0l6.6-6.6a2.2 2.2 0 0 0 0-3.1l-6.3-6.3a2.4 2.4 0 0 0-1.7-.7Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle cx="8.5" cy="8.5" r="1.1" fill="currentColor" />
      </svg>
    ),
  },
];

export default function About() {
  const reduced = Boolean(useReducedMotion());

  const reveal = (delay = 0) =>
    reduced
      ? {
          initial: { opacity: 0 },
          whileInView: { opacity: 1 },
          viewport: { once: true, amount: 0.08 },
          transition: { duration: 0.2 },
        }
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.08 },
          transition: { duration: 0.5, delay, ease: EASE_OUT },
        };

  const scrollToContact = () => {
    scrollToSection(SECTION_IDS.contact, reduced);
  };

  const cardDelays = [0.04, 0.12, 0.19, 0.25] as const;

  return (
    <section
      id={SECTION_IDS.about}
      aria-labelledby="about-heading"
      className="px-5 py-20 text-paper sm:px-6 md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Верхний блок: имя, текст и pill-кнопка слева + реальный портрет Милана справа */}
        <div className="grid items-start gap-12 md:grid-cols-12 md:gap-16">
          <div className="order-2 md:order-1 md:col-span-7">
            <SplitText
              as="h2"
              id="about-heading"
              text={SITE.name}
              stagger={0.026}
              className="text-balance font-serif text-[clamp(2.4rem,4.8vw,4.35rem)] font-semibold leading-[1.06] tracking-[-0.015em] text-paper"
            />

            <motion.div
              {...reveal(0.14)}
              className="mt-5 max-w-[54ch] space-y-4 text-pretty font-sans text-base font-light leading-[1.72] text-paper/75 md:text-[1.0625rem]"
            >
              <p>
                I’m a Slovenian portrait photographer based in Linz, Austria. To
                me, portraiture shouldn’t involve stiff poses - it should
                capture who you really are when you’re relaxed.
              </p>
              <p>
                That’s why I like to meet in person before the shoot: it lets me
                learn what inspires you and shape the session around your
                personality. Whether we plan every detail or keep things
                spontaneous, I bring calm energy, reliability, and deep respect
                for everyone’s time.
              </p>
            </motion.div>

            <motion.div {...reveal(0.22)} className="mt-8">
              <button
                type="button"
                onClick={scrollToContact}
                className="uiverse-cta-btn eyebrow"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="arr-2">
                  <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
                </svg>
                <span className="text">Get in Touch</span>
                <span aria-hidden="true" className="circle" />
                <svg viewBox="0 0 24 24" aria-hidden="true" className="arr-1">
                  <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
                </svg>
              </button>
            </motion.div>
          </div>

          <motion.div
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, y: 24, scale: 0.96, filter: "blur(8px)" }
            }
            whileInView={
              reduced
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
            }
            viewport={{ once: true, amount: 0.14 }}
            transition={{
              duration: reduced ? 0.2 : 0.72,
              delay: reduced ? 0 : 0.08,
              ease: EASE_OUT,
            }}
            className="order-1 md:order-2 md:col-span-5 md:mt-1.5"
          >
            <div
              data-ambient-zone="true"
              data-ambient-src={IMAGES.sections.milanPortrait}
              data-ambient-mono="true"
              className="group mx-auto aspect-square w-full max-w-[340px] overflow-hidden rounded-[22px] shadow-[0_28px_70px_rgba(0,0,0,0.55)] sm:max-w-[400px] md:ml-auto md:mr-0 md:max-w-[460px]"
            >
              <img
                src={IMAGES.sections.milanPortrait}
                alt={`${SITE.name} portrait`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </motion.div>
        </div>

        {/* Нижние 4 блока с волновым проявлением и тактильным откликом при наведении */}
        <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-8 md:mt-16 lg:grid-cols-4 lg:gap-10">
          {HIGHLIGHTS.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={
                reduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 22, scale: 0.97, filter: "blur(4px)" }
              }
              whileInView={
                reduced
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
              }
              whileHover={reduced ? undefined : { y: -4 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: reduced ? 0.2 : 0.56,
                delay: reduced ? 0 : (cardDelays[idx] ?? 0.25),
                ease: EASE_OUT,
              }}
              className="group rounded-2xl transition-colors duration-300 sm:-m-4 sm:p-4 sm:hover:bg-white/[0.035]"
            >
              <div className="mb-4 inline-flex text-paper/80 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:text-paper">
                {item.icon}
              </div>
              <h3 className="font-serif text-xl font-semibold leading-snug text-paper">
                {item.title}
              </h3>
              <p className="mt-2 font-sans text-sm font-light leading-relaxed text-paper/55 transition-colors duration-300 group-hover:text-paper/75">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
