import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { IMAGES, PHOTOS, SECTION_IDS } from "@/constants";
import type { GalleryPhoto } from "@/types";

type ParallaxColumnsProps = {
  onOpenPhoto: (
    photos: GalleryPhoto[],
    initialIndex: number,
    title: string,
  ) => void;
};

const COLUMN_PHOTO_IDS = [
  ["creative-01", "portrait-02", "landscape-01"],
  ["creative-02", "portrait-01", "landscape-02"],
  ["creative-03", "portrait-03", "landscape-04"],
] as const;

export default function ParallaxColumns({ onOpenPhoto }: ParallaxColumnsProps) {
  const reduced = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Выраженный встречный ход 3 колонок на десктопе
  const y1 = useTransform(scrollYProgress, [0, 1], [90, -190]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-110, 190]);
  const y3 = useTransform(scrollYProgress, [0, 1], [60, -140]);
  const columnMotion = [y1, y2, y3] as const;

  const columns = COLUMN_PHOTO_IDS.map((ids) =>
    ids
      .map((id) => PHOTOS.find((p) => p.id === id))
      .filter((p): p is GalleryPhoto => p !== undefined),
  );

  const flatPhotos = columns.flat();

  const handleOpen = (photo: GalleryPhoto) => {
    const idx = Math.max(
      0,
      PHOTOS.findIndex((p) => p.id === photo.id),
    );
    onOpenPhoto(PHOTOS, idx, "Additional Work");
  };

  const enableParallax = isDesktop && !reduced;

  return (
    <section
      ref={containerRef}
      id={SECTION_IDS.parallax}
      aria-labelledby="perspectives-heading"
      className="relative overflow-hidden py-28 text-paper md:py-44"
    >
      {/* Стационарные вертикальные зоны ambient-фона по рядам галереи (без джиттера параллакса) */}
      <div
        aria-hidden="true"
        data-ambient-zone="true"
        data-ambient-src={IMAGES.gallery.creative02.src}
        data-ambient-position="50% 26%"
        className="pointer-events-none absolute inset-x-0 top-[22%] h-px"
      />
      <div
        aria-hidden="true"
        data-ambient-zone="true"
        data-ambient-src={IMAGES.gallery.portrait02.src}
        data-ambient-mono="true"
        data-ambient-position="50% 28%"
        className="pointer-events-none absolute inset-x-0 top-[53%] h-px"
      />
      <div
        aria-hidden="true"
        data-ambient-zone="true"
        data-ambient-src={IMAGES.gallery.landscape02.src}
        data-ambient-position="50% 50%"
        className="pointer-events-none absolute inset-x-0 top-[84%] h-px"
      />
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="mb-14 text-center md:mb-24">
          <h2
            id="perspectives-heading"
            className="font-serif text-[clamp(2rem,4.4vw,3.6rem)] font-normal uppercase tracking-[0.04em] text-paper"
          >
            Additional Work
          </h2>
          <p className="mx-auto mt-3 max-w-md font-sans text-sm font-light leading-relaxed text-paper/60">
            Sports, movement, and candid frames beyond the{" "}
            <br className="hidden sm:inline" />
            main portrait series.
          </p>
        </div>

        {/* Мобильная сетка 2 колонки без параллакса */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:hidden">
          {flatPhotos.slice(0, 8).map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => handleOpen(photo)}
              aria-label={`Open ${photo.title}`}
              className="group relative aspect-[3/4] w-full overflow-hidden rounded-none bg-canvas/40 text-left"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: photo.position ?? "50% 50%" }}
                className={`h-full w-full object-cover ${photo.mono ? "grayscale" : ""}`}
              />
            </button>
          ))}
        </div>

        {/* Десктоп: 3-колоночный глубокий скролл-параллакс */}
        <div className="hidden grid-cols-3 gap-6 md:grid lg:gap-8">
          {columns.map((col, colIdx) => (
            <motion.div
              key={colIdx}
              style={enableParallax ? { y: columnMotion[colIdx] } : undefined}
              className={`flex flex-col gap-6 will-change-transform lg:gap-8 ${
                colIdx === 1 ? "mt-16" : ""
              }`}
            >
              {col.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => handleOpen(photo)}
                  aria-label={`Open ${photo.title}`}
                  className="group relative aspect-[3/4] w-full overflow-hidden rounded-none bg-canvas/40 text-left"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: photo.position ?? "50% 50%" }}
                    className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] ${
                      photo.mono ? "grayscale" : ""
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#0D0D0D]/0 transition-colors duration-300 group-hover:bg-[#0D0D0D]/25"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="font-sans text-sm font-light text-paper">
                      {photo.title}
                    </span>
                    <span className="eyebrow text-paper/80">View →</span>
                  </div>
                </button>
              ))}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
