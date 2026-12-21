import { useRef, useState, type MouseEvent } from "react";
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

export default function Process() {
  const reduced = Boolean(useReducedMotion());
  const [modeId, setModeId] = useState<ProcessModeId>("сurated");
  const [direction, setDirection] = useState<1 | -1>(1);
  const [activeStep, setActiveStep] = useState<number>(0);

  const deckRef = useRef<HTMLDivElement>(null);

  // Пружинный студийный свет, мягко следующий за курсором (Emil Kowalski useSpring pattern, 0 React re-renders)
  const rawX = useMotionValue(360);
  const rawY = useMotionValue(180);
  const lightX = useSpring(rawX, { stiffness: 150, damping: 24, mass: 0.6 });
  const lightY = useSpring(rawY, { stiffness: 150, damping: 24, mass: 0.6 });
  const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${lightX}px ${lightY}px, rgba(244, 244, 242, 0.075), transparent 72%)`;

  const currentMode =
    PROCESS_MODES.find((m) => m.id === modeId) ?? PROCESS_MODES[0];

  const selectMode = (nextId: ProcessModeId) => {
    if (nextId === modeId) return;
    setDirection(nextId === "spontaneous" ? 1 : -1);
    setModeId(nextId);
    setActiveStep(0);
  };

  const handleDeckMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced || !deckRef.current) return;
    const rect = deckRef.current.getBoundingClientRect();
    rawX.set(e.clientX - rect.left);
    rawY.set(e.clientY - rect.top);
  };

  const scrollToContact = () => {
    document.getElementById(SECTION_IDS.contact)?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const appleSpring = reduced
    ? { duration: 0.16 }
    : { type: "spring" as const, duration: 0.48, bounce: 0.1 };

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
          initial: { opacity: 0, y: 14 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.12 },
          transition: { duration: 0.52, delay, ease: EASE_OUT },
        };

  const contentSwapVariants = {
    enter: (dir: number) =>
      reduced ? { opacity: 0 } : { opacity: 0, x: dir * 14 },
    center: { opacity: 1, x: 0 },
    exit: (dir: number) =>
      reduced ? { opacity: 0 } : { opacity: 0, x: dir * -14 },
  };

  return (
    <section
      id={SECTION_IDS.process}
      aria-labelledby="process-heading"
      className="scroll-mt-24 px-6 pb-28 pt-40 text-paper md:px-12 md:pb-40 md:pt-56"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Верхняя шапка секции: заголовок и подзаголовок слева сверху + осмысленный переключатель формата съёмки справа */}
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

          {/* Переключатель двух реальных сценариев работы Милана (Planned vs Spontaneous) */}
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
                    className={`pressable relative rounded-full px-5 py-2.5 font-sans text-xs font-medium tracking-[0.06em] transition-colors duration-200 sm:text-[13px] ${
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

            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={currentMode.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="pl-2 font-sans text-xs font-light text-paper/45 lg:pl-0"
              >
                {currentMode.caption}
              </motion.p>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Интерактивная раскрывающаяся дека из 3 этапов (0px сдвига по высоте CLS=0, пружинное раскрытие по ширине) */}
        <div
          ref={deckRef}
          onMouseMove={handleDeckMouseMove}
          className="group/deck relative mt-12 overflow-hidden rounded-[28px] p-1.5 md:mt-16"
        >
          {/* Мягкий студийный блик за карточками на десктопе */}
          {!reduced && (
            <motion.div
              aria-hidden="true"
              style={{ background: spotlightBg }}
              className="pointer-events-none absolute inset-0 hidden rounded-[28px] opacity-0 transition-opacity duration-500 group-hover/deck:opacity-100 lg:block"
            />
          )}

          <div
            onMouseLeave={() => setActiveStep(0)}
            className="relative z-10 flex flex-col gap-3.5 lg:flex-row lg:items-stretch lg:gap-4"
          >
            {currentMode.steps.map((step, idx) => {
              const isExpanded = activeStep === idx;
              const stepDelays = [0.06, 0.16, 0.24] as const;

              return (
                <motion.div
                  key={step.number}
                  layout
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 26, scale: 0.96, filter: "blur(5px)" }
                  }
                  whileInView={
                    reduced
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
                  }
                  whileHover={reduced ? undefined : { y: -3 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    layout: appleSpring,
                    opacity: {
                      duration: reduced ? 0.2 : 0.56,
                      delay: reduced ? 0 : (stepDelays[idx] ?? 0.24),
                      ease: EASE_OUT,
                    },
                    y: {
                      duration: reduced ? 0.2 : 0.56,
                      delay: reduced ? 0 : (stepDelays[idx] ?? 0.24),
                      ease: EASE_OUT,
                    },
                    scale: {
                      duration: reduced ? 0.2 : 0.56,
                      delay: reduced ? 0 : (stepDelays[idx] ?? 0.24),
                      ease: EASE_OUT,
                    },
                    filter: {
                      duration: reduced ? 0.2 : 0.56,
                      delay: reduced ? 0 : (stepDelays[idx] ?? 0.24),
                      ease: EASE_OUT,
                    },
                  }}
                  onMouseEnter={() => setActiveStep(idx)}
                  onFocus={() => setActiveStep(idx)}
                  onClick={() => setActiveStep(idx)}
                  style={{ flex: isExpanded ? 1.32 : 1 }}
                  className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-[24px] p-6 transition-colors duration-300 md:p-8 ${
                    isExpanded
                      ? "bg-white/[0.075] shadow-[0_28px_70px_rgba(0,0,0,0.45)]"
                      : "bg-white/[0.03] hover:bg-white/[0.05]"
                  }`}
                >
                  {/* Верхняя строка: ровный номер Manrope tabular-nums + ценностный бейдж */}
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className={`inline-flex h-10 items-center rounded-full px-4 font-sans text-xs font-semibold tracking-[0.08em] tabular-nums transition-colors duration-300 ${
                        isExpanded
                          ? "bg-paper text-ink"
                          : "bg-white/[0.06] text-paper/60 group-hover:text-paper"
                      }`}
                    >
                      {step.number}
                    </span>

                    <AnimatePresence
                      mode="popLayout"
                      initial={false}
                      custom={direction}
                    >
                      <motion.span
                        key={`${modeId}-${step.tag}`}
                        custom={direction}
                        variants={contentSwapVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                          duration: reduced ? 0.14 : 0.24,
                          ease: EASE_OUT,
                        }}
                        className={`rounded-full px-3.5 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-300 ${
                          isExpanded
                            ? "bg-white/[0.08] text-paper/90"
                            : "text-paper/40 group-hover:text-paper/65"
                        }`}
                      >
                        {step.tag}
                      </motion.span>
                    </AnimatePresence>
                  </div>

                  {/* Основной контент шага с направленной хореографией при смене режима */}
                  <AnimatePresence
                    mode="popLayout"
                    initial={false}
                    custom={direction}
                  >
                    <motion.div
                      key={`${modeId}-${step.number}`}
                      custom={direction}
                      variants={contentSwapVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        duration: reduced ? 0.15 : 0.28,
                        ease: EASE_OUT,
                      }}
                      className="mt-5"
                    >
                      <h3
                        className={`font-serif text-[clamp(1.7rem,2.35vw,2.3rem)] font-normal leading-[1.08] transition-colors duration-300 ${
                          isExpanded
                            ? "text-paper"
                            : "text-paper/80 group-hover:text-paper"
                        }`}
                      >
                        {step.title}
                      </h3>

                      <p
                        className={`mt-2.5 max-w-[46ch] font-sans text-sm font-light leading-[1.64] transition-colors duration-300 md:text-[0.95rem] ${
                          isExpanded
                            ? "text-paper/75"
                            : "text-paper/50 group-hover:text-paper/65"
                        }`}
                      >
                        {step.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>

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
