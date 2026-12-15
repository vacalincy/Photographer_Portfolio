import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { EASE_OUT, IMAGES, SECTION_IDS, SITE } from "@/constants";

export default function Hero() {
  const reduced = Boolean(useReducedMotion());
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
      aria-label={SITE.name}
      className="relative h-svh min-h-[620px] w-full overflow-hidden bg-canvas"
    >
      {/* Высокий слой портрета с запасом сверху/снизу для глубокого параллакса без зазоров */}
      <motion.div
        style={reduced ? undefined : { y: bgY, scale: bgScale }}
        className="absolute inset-x-0 -bottom-[6%] -top-[28%] will-change-transform"
      >
        <motion.img
          src={IMAGES.hero.main}
          alt={`Portrait photograph by ${SITE.name}`}
          decoding="async"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduced ? 0.2 : 0.75, ease: EASE_OUT }}
          className="h-full w-full object-cover object-center"
        />
      </motion.div>

      {/* Мягкий графитовый градиент в единый фон #121214 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0D0D]/35 via-transparent to-[#0D0D0D]/85"
      />

      {/* Крупное имя с фамилией и описание под ним в левом нижнем углу */}
      <motion.div
        style={reduced ? undefined : { y: textY, opacity: textOpacity }}
        className="absolute bottom-0 left-6 right-6 z-10 pb-[calc(2.25rem+env(safe-area-inset-bottom,0px))] md:left-12 md:right-12 md:pb-14"
      >
        <motion.h1
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduced ? 0.2 : 0.58,
            delay: reduced ? 0 : 0.08,
            ease: EASE_OUT,
          }}
          className="font-sans text-[clamp(2.65rem,6.6vw,5.25rem)] font-normal leading-[1.03] tracking-[-0.02em] text-paper"
        >
          {SITE.name}
        </motion.h1>

        <motion.p
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduced ? 0.2 : 0.5,
            delay: reduced ? 0 : 0.16,
            ease: EASE_OUT,
          }}
          className="mt-3.5 font-sans text-xs font-light text-paper/75 md:text-sm"
        >
          {SITE.role}
        </motion.p>
      </motion.div>
    </section>
  );
}
