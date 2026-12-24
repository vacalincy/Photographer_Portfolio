import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import SplitText from "@/components/ui/SplitText";
import {
  EASE_OUT,
  PROCESS_MODES,
  SECTION_IDS,
  type ProcessModeId,
} from "@/constants";
import { scrollToSection } from "@/utils";

const GRID_COLUMNS_BY_ACTIVE = [
  "lg:grid-cols-[1.2fr_0.9fr_0.9fr]",
  "lg:grid-cols-[0.9fr_1.2fr_0.9fr]",
  "lg:grid-cols-[0.9fr_0.9fr_1.2fr]",
] as const;

export default function Process() {
  const reduced = Boolean(useReducedMotion());
  const [modeId, setModeId] = useState<ProcessModeId>("сurated");
  const [direction, setDirection] = useState<1 | -1>(1);
  const [activeStep, setActiveStep] = useState<number>(0);

  const deckRef = useRef<HTMLDivElement>(null);
  const deckRectRef = useRef<DOMRect | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  // На мобильном / узком экране (< 1024px) активная карточка всегда выбирается по близости её центра к середине экрана при скролле
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    let rafId = 0;

    const updateClosestStep = () => {
      rafId = 0;
      if (!mq.matches) return;

      const cards = cardRefs.current;
      const vh = window.innerHeight;
      const targetY = vh * 0.48;
      let bestIdx = -1;
      let bestDist = Infinity;

      for (let i = 0; i < cards.length; i++) {
        const el = cards[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= vh) continue;
        const dist = Math.abs(rect.top + rect.height / 2 - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }

      if (bestIdx !== -1) {
        setActiveStep((prev) => (prev === bestIdx ? prev : bestIdx));
      }
    };

    const onScroll = () => {
      if (!mq.matches || rafId) return;
      rafId = window.requestAnimationFrame(updateClosestStep);
    };

    updateClosestStep();
    window.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener("change", updateClosestStep);
    return () => {
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", updateClosestStep);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [modeId]);

  // Пружинный студийный свет за карточками без чтения DOM на каждый mousemove
  const rawX = useMotionValue(360);
  const rawY = useMotionValue(180);
  const lightX = useSpring(rawX, { stiffness: 140, damping: 26, mass: 0.6 });
  const lightY = useSpring(rawY, { stiffness: 140, damping: 26, mass: 0.6 });
  const spotlightBg = useMotionTemplate`radial-gradient(540px circle at ${lightX}px ${lightY}px, rgba(244, 244, 242, 0.07), transparent 72%)`;

  const currentMode =
    PROCESS_MODES.find((m) => m.id === modeId) ?? PROCESS_MODES[0];

  const selectMode = (nextId: ProcessModeId) => {
    if (nextId === modeId) return;
    setDirection(nextId === "spontaneous" ? 1 : -1);
    setModeId(nextId);
    setActiveStep(0);
  };

  const cacheDeckRect = () => {
    if (deckRef.current) {
      deckRectRef.current = deckRef.current.getBoundingClientRect();
    }
  };

  const handleDeckMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const rect =
      deckRectRef.current ?? deckRef.current?.getBoundingClientRect() ?? null;
    if (!rect) return;
    rawX.set(e.clientX - rect.left);
    rawY.set(e.clientY - rect.top);
  };

  const scrollToContact = () => {
    scrollToSection(SECTION_IDS.contact, reduced);
  };

  const pillSpring = reduced
    ? { duration: 0.16 }
    : { type: "spring" as const, stiffness: 360, damping: 32 };

  const reveal = (delay = 0) =>
    reduced
      ? {
          initial: { opacity: 0 },
          whileInView: { opacity: 1 },
          viewport: { once: true, amount: 0.12 },
          transition: { duration: 0.2 },
        }
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.12 },
          transition: { duration: 0.54, delay, ease: EASE_OUT },
        };

  return (
    <section
      id={SECTION_IDS.process}
      aria-labelledby="process-heading"
      className="px-5 pb-20 pt-24 text-paper sm:px-6 md:px-12 md:pb-40 md:pt-56"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Верхняя шапка секции: заголовок и подзаголовок слева + переключатель формата съёмки справа */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <SplitText
              as="h2"
              id="process-heading"
              text="How We’ll Work Together"
              stagger={0.022}
              className="font-serif text-[clamp(2.5rem,4.8vw,4.35rem)] font-normal leading-[1.03] tracking-[-0.015em] text-paper"
            />

            <motion.p
              {...reveal(0.14)}
              className="mt-4 max-w-[50ch] text-pretty font-sans text-base font-light leading-[1.7] text-paper/65 md:text-lg"
            >
              There are two ways to shoot, depending on your pace. You can
              either plan every detail in advance, or you can just go with the
              flow and do it spontaneously.
            </motion.p>
          </div>

          {/* Переключатель двух сценариев работы Милана */}
          <motion.div
            {...reveal(0.1)}
            className="flex flex-col items-start gap-2.5 lg:items-end"
          >
            <div
              role="tablist"
              aria-label="Shooting format"
              className="inline-flex rounded-full bg-white/[0.05] p-1.5"
            >
              {PROCESS_MODES.map((mode) => {
                const selected = mode.id === modeId;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => selectMode(mode.id)}
                    className={`pressable relative rounded-full px-4 py-2.5 font-sans text-xs font-medium tracking-[0.06em] transition-colors duration-200 sm:px-5 sm:text-[13px] ${
                      selected ? "text-ink" : "text-paper/65 hover:text-paper"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="process-mode-pill"
                        transition={pillSpring}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-paper shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
                      />
                    )}
                    <span className="relative z-10">{mode.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid pl-2 lg:justify-items-end lg:pl-0">
              <AnimatePresence initial={false}>
                <motion.p
                  key={currentMode.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                  className="[grid-area:1/1] font-sans text-xs font-light text-paper/45"
                >
                  {currentMode.caption}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Интерактивная дека из 3 этапов: плавный нативный grid-переход без FLIP-растяжения букв и без прыжков переноса строк */}
        <motion.div
          ref={deckRef}
          {...reveal(0.14)}
          onMouseEnter={cacheDeckRect}
          onMouseMove={handleDeckMouseMove}
          className="group/deck relative mt-12 overflow-hidden rounded-[28px] p-1.5 md:mt-16"
        >
          {!reduced && (
            <motion.div
              aria-hidden="true"
              style={{ background: spotlightBg }}
              className="pointer-events-none absolute inset-0 hidden rounded-[28px] opacity-0 transition-opacity duration-500 group-hover/deck:opacity-100 lg:block"
            />
          )}

          <div
            onMouseLeave={() => setActiveStep(0)}
            className={`relative z-10 grid grid-cols-1 gap-3.5 lg:gap-4 ${
              GRID_COLUMNS_BY_ACTIVE[activeStep] ?? GRID_COLUMNS_BY_ACTIVE[0]
            } ${
              reduced
                ? ""
                : "lg:transition-[grid-template-columns] lg:duration-500 lg:ease-[cubic-bezier(0.22,1,0.36,1)]"
            }`}
          >
            {currentMode.steps.map((step, idx) => {
              const isExpanded = activeStep === idx;

              return (
                <article
                  key={step.number}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  tabIndex={0}
                  onMouseEnter={() => setActiveStep(idx)}
                  onFocus={() => setActiveStep(idx)}
                  onClick={() => setActiveStep(idx)}
                  className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] p-5 outline-none transition-[background-color,box-shadow,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-paper sm:rounded-[24px] sm:p-6 md:p-8 ${
                    isExpanded
                      ? "bg-white/[0.075] shadow-[0_26px_64px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.1)]"
                      : "bg-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:bg-white/[0.048]"
                  }`}
                >
                  {/* Мягкий внутренний световой ореол активной карточки (анимируется только GPU opacity) */}
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        "radial-gradient(120% 95% at 0% 0%, rgba(244, 244, 242, 0.075) 0%, transparent 66%)",
                    }}
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isExpanded ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <div className="relative z-10">
                    {/* Верхняя строка: номер шага + плашка этапа */}
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex h-10 items-center rounded-full px-4 font-sans text-xs font-semibold tracking-[0.08em] tabular-nums transition-[background-color,color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isExpanded
                            ? "scale-[1.03] bg-paper text-ink"
                            : "scale-100 bg-white/[0.06] text-paper/60 group-hover:text-paper"
                        }`}
                      >
                        {step.number}
                      </span>

                      <div className="grid justify-items-end">
                        <AnimatePresence initial={false}>
                          <motion.span
                            key={`${modeId}-${step.tag}`}
                            initial={
                              reduced
                                ? { opacity: 0 }
                                : { opacity: 0, x: direction * 8 }
                            }
                            animate={{ opacity: 1, x: 0 }}
                            exit={
                              reduced
                                ? { opacity: 0 }
                                : { opacity: 0, x: direction * -8 }
                            }
                            transition={{
                              duration: reduced ? 0.14 : 0.24,
                              ease: EASE_OUT,
                            }}
                            className={`[grid-area:1/1] whitespace-nowrap rounded-full px-3.5 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.14em] transition-[background-color,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isExpanded
                                ? "bg-white/[0.08] text-paper/90"
                                : "bg-transparent text-paper/40 group-hover:text-paper/65"
                            }`}
                          >
                            {step.tag}
                          </motion.span>
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Текстовый блок фиксированной оптической ширины на десктопе — строки НЕ перепрыгивают при расширении карточки */}
                    <div className="mt-6 grid">
                      <AnimatePresence initial={false}>
                        <motion.div
                          key={`${modeId}-${step.number}`}
                          initial={
                            reduced
                              ? { opacity: 0 }
                              : { opacity: 0, x: direction * 10 }
                          }
                          animate={{ opacity: 1, x: 0 }}
                          exit={
                            reduced
                              ? { opacity: 0 }
                              : { opacity: 0, x: direction * -10 }
                          }
                          transition={{
                            duration: reduced ? 0.15 : 0.28,
                            ease: EASE_OUT,
                          }}
                          className="[grid-area:1/1] lg:max-w-[332px]"
                        >
                          <h3
                            className={`font-serif text-[clamp(1.5rem,1.95vw,1.95rem)] font-normal leading-[1.15] transition-colors duration-500 ${
                              isExpanded
                                ? "text-paper"
                                : "text-paper/80 group-hover:text-paper"
                            }`}
                          >
                            {step.title}
                          </h3>

                          <p
                            className={`mt-3 font-sans text-sm font-light leading-[1.66] transition-colors duration-500 md:text-[0.9375rem] ${
                              isExpanded
                                ? "text-paper/78"
                                : "text-paper/50 group-hover:text-paper/65"
                            }`}
                          >
                            {step.description}
                          </p>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </motion.div>

        {/* Нижняя кнопка перехода к заявке слева под декой */}
        <motion.div
          {...reveal(0.18)}
          className="mt-8 flex items-center justify-start px-2"
        >
          <button
            type="button"
            onClick={scrollToContact}
            className="uiverse-cta-btn eyebrow shrink-0"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="arr-2">
              <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
            </svg>
            <span className="text">Book a Shoot</span>
            <span aria-hidden="true" className="circle" />
            <svg viewBox="0 0 24 24" aria-hidden="true" className="arr-1">
              <path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z" />
            </svg>
          </button>
        </motion.div>
      </div>
    </section>
  );
}
