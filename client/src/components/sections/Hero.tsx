import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import SplitText from "@/components/ui/SplitText";
import { EASE_OUT, SECTION_IDS } from "@/constants";
import { usePortfolioContent } from "@/hooks/usePortfolioContent";

export default function Hero() {
  const reduced = Boolean(useReducedMotion());
  const { site } = usePortfolioContent();
  const containerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Выраженный глубинный параллакс портрета и текста при прокрутке
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0px", "-56px"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);

  return (
    <section
      ref={containerRef}
      id={SECTION_IDS.home}
      aria-label={site.name}
      className="relative h-svh min-h-[560px] w-full overflow-hidden bg-canvas"
    >
      {/* Высокий слой портрета с запасом сверху/снизу для глубокого параллакса без зазоров */}
      <motion.div
        style={reduced ? undefined : { y: bgY, scale: bgScale }}
        className="absolute inset-x-0 -bottom-[6%] -top-[28%] will-change-transform"
      >
        {site.heroImage && (
          <motion.img
            src={site.heroImage}
            srcSet={site.heroSrcSet}
            sizes="100vw"
            alt={`Portrait photograph by ${site.name}`}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            style={{ objectPosition: site.heroPosition }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.045 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduced ? 0.2 : 0.95, ease: EASE_OUT }}
            className="h-full w-full object-cover"
          />
        )}
      </motion.div>

      {/* Плавная входная вуаль (fade-out занавеса при первом заходе на сайт) */}
      {!reduced && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.85, ease: EASE_OUT }}
          className="pointer-events-none absolute inset-0 z-[5] bg-[#0D0D0D]"
        />
      )}

      {/* Мягкий графитовый градиент в единый фон */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0D0D]/35 via-transparent to-[#0D0D0D]/85"
      />

      {/* Крупное имя с побуквенным выходом снизу вверх + описание под ним */}
      <motion.div
        style={reduced ? undefined : { y: textY, opacity: textOpacity }}
        className="absolute bottom-0 left-6 right-6 z-10 pb-[calc(2.25rem+env(safe-area-inset-bottom,0px))] md:left-12 md:right-12 md:pb-14"
      >
        <SplitText
          as="h1"
          text={site.name}
          trigger="mount"
          delay={0.16}
          stagger={0.032}
          duration={0.58}
          className="font-serif text-[clamp(2.85rem,7vw,5.75rem)] font-normal leading-[1.02] tracking-[-0.02em] text-paper"
        />

        <motion.p
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduced ? 0.2 : 0.56,
            delay: reduced ? 0 : 0.52,
            ease: EASE_OUT,
          }}
          className="mt-3.5 font-sans text-xs font-light text-paper/75 md:text-sm"
        >
          {site.role}
        </motion.p>
      </motion.div>
    </section>
  );
}
