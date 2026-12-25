import { useLayoutEffect, useMemo, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import SplitText from "@/components/ui/SplitText";
import { EASE_OUT } from "@/constants";
import { usePortfolioContent } from "@/hooks/usePortfolioContent";
import type { FeaturedSeries, GalleryPhoto } from "@/types";

type CategoryGalleryPageProps = {
  series: FeaturedSeries;
  photos: GalleryPhoto[];
  onBack: () => void;
  onOpenLightbox: (
    photos: GalleryPhoto[],
    initialIndex: number,
    title: string,
  ) => void;
};

const SERIES_EDITORIAL_COPY: Record<FeaturedSeries["id"], readonly string[]> = {
  "creative-portraits": [
    "Creative portraits are a chance to try new things. You can experiment with light, poses, styling and different locations. This lets you create something better than a normal photo shoot.",
  ],
  portraits: [
    "Portrait photography is all about the person in front of the camera. It's about their emotions, natural beauty, and the small details that make them who they are. Wherever you take the photo, the setting is not as important.",
    "The goal is simple: real, natural photos that show who you really are.",
  ],
  "landscapes-cities": [
    "When I'm not taking pictures of people, I like to take pictures of landscapes, nature and quiet places in cities. It's a way to slow down, pay attention to the light, and capture the atmosphere of a place.",
    "Every photo here is just a view or moment that I found interesting.",
  ],
};

type IndexedPhoto = {
  photo: GalleryPhoto;
  lightboxIndex: number;
};

type EditorialRow =
  | { kind: "full-wide"; items: [IndexedPhoto] }
  | { kind: "two-vertical"; items: [IndexedPhoto, IndexedPhoto] }
  | {
      kind: "three-columns";
      items: [IndexedPhoto, IndexedPhoto, IndexedPhoto];
    }
  | { kind: "centered-feature"; items: [IndexedPhoto] }
  | { kind: "two-wide"; items: [IndexedPhoto, IndexedPhoto] };

/**
 * Раскладывает фотографии категории в разнообразные сетки,
 * где КАЖДЫЙ ряд строго симметричен и выровнен ровно по центральной оси страницы:
 * 1) full-wide — большая горизонтальная панорама на всю ширину (100%)
 * 2) two-vertical — два высоких столбика 6 + 6 (3:4)
 * 3) three-columns — три ровных столбика в ряд 4 + 4 + 4 (3:4)
 * 4) centered-feature — крупный кинематографичный кадр строго по центру (78% ширины с равными полями)
 * 5) two-wide — два широких горизонтальных кадра 6 + 6 (4:3)
 */
function buildEditorialRows(
  photos: GalleryPhoto[],
  coverSrc: string,
): EditorialRow[] {
  const indexed: IndexedPhoto[] = photos.map((photo, idx) => ({
    photo,
    lightboxIndex: idx,
  }));

  // Если первый кадр совпадает с обложкой Hero, переносим его в конец, чтобы сразу после текста шёл новый кадр
  if (indexed.length > 1 && indexed[0].photo.src === coverSrc) {
    const first = indexed.shift()!;
    indexed.push(first);
  }

  const rows: EditorialRow[] = [];
  const pattern = [
    "full-wide",
    "two-vertical",
    "three-columns",
    "centered-feature",
    "two-wide",
  ] as const;

  let cursor = 0;
  let step = 0;

  while (cursor < indexed.length) {
    const remaining = indexed.length - cursor;
    const explicitSize = indexed[cursor].photo.layoutSize;
    const mode =
      explicitSize && explicitSize !== "auto"
        ? explicitSize
        : pattern[step % pattern.length];
    if (!explicitSize || explicitSize === "auto") {
      step++;
    }

    if (mode === "full-wide") {
      rows.push({ kind: "full-wide", items: [indexed[cursor]] });
      cursor += 1;
      continue;
    }

    if (mode === "centered-feature") {
      rows.push({ kind: "centered-feature", items: [indexed[cursor]] });
      cursor += 1;
      continue;
    }

    if (mode === "three-columns" && remaining >= 3) {
      rows.push({
        kind: "three-columns",
        items: [indexed[cursor], indexed[cursor + 1], indexed[cursor + 2]],
      });
      cursor += 3;
      continue;
    }

    if (remaining >= 2) {
      rows.push({
        kind: mode === "two-wide" ? "two-wide" : "two-vertical",
        items: [indexed[cursor], indexed[cursor + 1]],
      });
      cursor += 2;
      continue;
    }

    rows.push({ kind: "centered-feature", items: [indexed[cursor]] });
    cursor += 1;
  }

  return rows;
}

type ParallaxPhotoCardProps = {
  item: IndexedPhoto;
  className: string;
  parallaxAmount?: number;
  reduced: boolean;
  onOpen: (lightboxIndex: number) => void;
};

function ParallaxPhotoCard({
  item,
  className,
  parallaxAmount = 13,
  reduced,
  onOpen,
}: ParallaxPhotoCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${parallaxAmount}%`, `${parallaxAmount}%`],
  );

  const { photo, lightboxIndex } = item;

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onOpen(lightboxIndex)}
      aria-label={`Inspect ${photo.alt}`}
      className={`group relative block w-full overflow-hidden rounded-none bg-canvas/40 text-left ${className}`}
    >
      <motion.div
        style={reduced ? undefined : { y: parallaxY }}
        className="pointer-events-none absolute inset-x-0 -bottom-[20%] -top-[20%] will-change-transform"
      >
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(max-width: 768px) 92vw, 78vw"
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: photo.position ?? "50% 50%" }}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] ${
            photo.mono ? "grayscale" : ""
          }`}
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#0D0D0D]/0 transition-colors duration-300 group-hover:bg-[#0D0D0D]/22"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-end p-5 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
        <span className="eyebrow text-paper/80">View →</span>
      </div>
    </button>
  );
}

export default function CategoryGalleryPage({
  series,
  photos,
  onBack,
  onOpenLightbox,
}: CategoryGalleryPageProps) {
  const reduced = Boolean(useReducedMotion());
  const { editorialCopyBySeries, ui } = usePortfolioContent();
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(heroProgress, [0, 1], ["0%", "20%"]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [series.id]);

  const copy =
    editorialCopyBySeries[series.id] ??
    SERIES_EDITORIAL_COPY[series.id as keyof typeof SERIES_EDITORIAL_COPY] ??
    [];
  const rows = useMemo(
    () => buildEditorialRows(photos, series.cover),
    [photos, series.cover],
  );

  const scrollToIntro = () => {
    document.getElementById("category-intro")?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const handleOpenPhoto = (lightboxIndex: number) => {
    onOpenLightbox(photos, lightboxIndex, series.title);
  };

  return (
    <div className="text-paper">
      {/* 1. Полноэкранный Hero категории */}
      <section
        ref={heroRef}
        aria-label={series.title}
        data-ambient-zone="true"
        data-ambient-hero="true"
        data-ambient-src={series.cover}
        data-ambient-mono={series.mono ? "true" : undefined}
        data-ambient-position={series.position ?? "50% 50%"}
        className="amb-hero-section relative h-svh min-h-[620px] w-full overflow-hidden bg-canvas"
      >
        <motion.div
          style={reduced ? undefined : { y: heroY }}
          className="amb-hero-fallback pointer-events-none absolute inset-x-0 -bottom-[6%] -top-[28%] will-change-transform"
        >
          <img
            src={series.cover}
            alt={series.title}
            style={{ objectPosition: series.position ?? "50% 50%" }}
            className={`h-full w-full object-cover ${series.mono ? "grayscale" : ""}`}
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="amb-hero-fallback pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0D0D]/40 via-[#0D0D0D]/15 to-[#0D0D0D]/45"
        />

        {/* Кнопка возврата слева вверху */}
        <button
          type="button"
          onClick={onBack}
          className="eyebrow pressable fixed left-6 top-[calc(1.25rem+env(safe-area-inset-top,0px))] z-40 inline-flex min-h-[44px] items-center gap-2 text-paper/80 hover:text-paper md:left-10 md:top-7"
        >
          <span aria-hidden="true">←</span>
          <span>Back</span>
        </button>

        {/* Заголовок серии по центру */}
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center">
          <SplitText
            as="h1"
            text={series.title}
            trigger="mount"
            delay={0.12}
            stagger={0.024}
            className="max-w-5xl font-serif text-[clamp(2.1rem,6vw,6rem)] font-semibold uppercase leading-[1.136] text-paper"
          />
        </div>

        {/* Нижний призыв SCROLL ∨ */}
        <button
          type="button"
          onClick={scrollToIntro}
          aria-label="Scroll to gallery"
          className="pressable absolute bottom-6 left-1/2 z-10 flex min-h-[44px] -translate-x-1/2 flex-col items-center gap-1.5 pb-[env(safe-area-inset-bottom,0px)] text-paper/75 hover:text-paper md:bottom-8"
        >
          <span className="font-display text-[11px] font-light uppercase tracking-[0.26em]">
            {ui.gallery.scroll}
          </span>
          <svg
            viewBox="0 0 24 14"
            fill="none"
            aria-hidden="true"
            className="h-3.5 w-6 stroke-current"
          >
            <polyline
              points="2 2 12 11 22 2"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </section>

      {/* 2. Текстовый вводный блок */}
      <section
        id="category-intro"
        className="mx-auto max-w-[1100px] px-5 py-14 sm:px-6 md:px-12 md:py-28"
      >
        <div className="space-y-6 font-sans text-base font-light leading-relaxed text-paper/80 md:text-lg">
          {copy.map((paragraph, idx) => (
            <motion.p
              key={idx}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: reduced ? 0.2 : 0.54,
                delay: reduced ? 0 : idx * 0.1,
                ease: EASE_OUT,
              }}
            >
              {paragraph}
            </motion.p>
          ))}
        </div>
      </section>

      {/* 3. Разнообразные центрированные сетки с глубоким оконным параллаксом на КАЖДОЙ фотографии */}
      <section
        aria-label={`${series.title} gallery`}
        className="mx-auto max-w-[1440px] space-y-6 px-5 pb-16 sm:px-6 md:space-y-16 md:px-12 md:pb-32"
      >
        {rows.map((row, rowIdx) => {
          const anchorPhoto = row.items[0].photo;
          const ambientProps = {
            "data-ambient-zone": "true",
            "data-ambient-src": anchorPhoto.src,
            "data-ambient-mono": anchorPhoto.mono ? "true" : undefined,
            "data-ambient-position": anchorPhoto.position ?? "50% 50%",
          };

          if (row.kind === "full-wide") {
            return (
              <div key={`row-${rowIdx}`} {...ambientProps}>
                <ParallaxPhotoCard
                  item={row.items[0]}
                  parallaxAmount={16}
                  reduced={reduced}
                  onOpen={handleOpenPhoto}
                  className="h-[46svh] min-h-[280px] md:h-[78svh]"
                />
              </div>
            );
          }

          if (row.kind === "two-vertical") {
            return (
              <div
                key={`row-${rowIdx}`}
                {...ambientProps}
                className="grid grid-cols-2 gap-3 sm:gap-5 md:gap-10"
              >
                <ParallaxPhotoCard
                  item={row.items[0]}
                  parallaxAmount={13}
                  reduced={reduced}
                  onOpen={handleOpenPhoto}
                  className="aspect-[3/4]"
                />
                <ParallaxPhotoCard
                  item={row.items[1]}
                  parallaxAmount={13}
                  reduced={reduced}
                  onOpen={handleOpenPhoto}
                  className="aspect-[3/4]"
                />
              </div>
            );
          }

          if (row.kind === "three-columns") {
            return (
              <div
                key={`row-${rowIdx}`}
                {...ambientProps}
                className="grid grid-cols-3 gap-2.5 sm:gap-4 md:gap-8"
              >
                <ParallaxPhotoCard
                  item={row.items[0]}
                  parallaxAmount={12}
                  reduced={reduced}
                  onOpen={handleOpenPhoto}
                  className="aspect-[3/4]"
                />
                <ParallaxPhotoCard
                  item={row.items[1]}
                  parallaxAmount={15}
                  reduced={reduced}
                  onOpen={handleOpenPhoto}
                  className="aspect-[3/4]"
                />
                <ParallaxPhotoCard
                  item={row.items[2]}
                  parallaxAmount={12}
                  reduced={reduced}
                  onOpen={handleOpenPhoto}
                  className="aspect-[3/4]"
                />
              </div>
            );
          }

          if (row.kind === "two-wide") {
            return (
              <div
                key={`row-${rowIdx}`}
                {...ambientProps}
                className="grid grid-cols-2 gap-3 sm:gap-5 md:gap-10"
              >
                <ParallaxPhotoCard
                  item={row.items[0]}
                  parallaxAmount={14}
                  reduced={reduced}
                  onOpen={handleOpenPhoto}
                  className="aspect-[4/3]"
                />
                <ParallaxPhotoCard
                  item={row.items[1]}
                  parallaxAmount={14}
                  reduced={reduced}
                  onOpen={handleOpenPhoto}
                  className="aspect-[4/3]"
                />
              </div>
            );
          }

          // centered-feature: крупный акцентный кадр строго по центру оси страницы с равными полями слева и справа
          return (
            <div key={`row-${rowIdx}`} {...ambientProps} className="w-full">
              <div className="mx-auto w-[86%] md:w-[78%]">
                <ParallaxPhotoCard
                  item={row.items[0]}
                  parallaxAmount={15}
                  reduced={reduced}
                  onOpen={handleOpenPhoto}
                  className="aspect-[16/10]"
                />
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
