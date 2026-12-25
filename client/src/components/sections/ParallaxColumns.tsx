import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { SECTION_IDS } from "@/constants";
import { usePortfolioContent } from "@/hooks/usePortfolioContent";
import type { GalleryPhoto } from "@/types";

type ParallaxColumnsProps = {
  onOpenPhoto: (
    photos: GalleryPhoto[],
    initialIndex: number,
    title: string,
  ) => void;
};

export default function ParallaxColumns({ onOpenPhoto }: ParallaxColumnsProps) {
  const reduced = Boolean(useReducedMotion());
  const { photos, additionalPhotoIds, site, ui } = usePortfolioContent();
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

  // Выраженный встречный ход 3 колонок (мягче на мобильном, глубже на десктопе)
  const y1 = useTransform(
    scrollYProgress,
    [0, 1],
    isDesktop ? [90, -190] : [36, -72],
  );
  const y2 = useTransform(
    scrollYProgress,
    [0, 1],
    isDesktop ? [-110, 190] : [-44, 78],
  );
  const y3 = useTransform(
    scrollYProgress,
    [0, 1],
    isDesktop ? [60, -140] : [28, -58],
  );
  const columnMotion = [y1, y2, y3] as const;

  const selectedPhotos = additionalPhotoIds
    .map((id) => photos.find((p) => p.id === id))
    .filter((p): p is GalleryPhoto => p !== undefined);

  const pool = selectedPhotos.length > 0 ? selectedPhotos : photos;
  const columns: GalleryPhoto[][] = [[], [], []];
  pool.forEach((photo, idx) => {
    columns[idx % 3].push(photo);
  });

  const handleOpen = (photo: GalleryPhoto) => {
    const idx = Math.max(
      0,
      photos.findIndex((p) => p.id === photo.id),
    );
    onOpenPhoto(photos, idx, site.additionalHeading);
  };

  const ambientTop = columns[0][0] ?? pool[0];
  const ambientMid = columns[1][1] ?? pool[1] ?? pool[0];
  const ambientLow = columns[2][2] ?? pool[2] ?? pool[0];

  const enableParallax = !reduced;

  return (
    <section
      ref={containerRef}
      id={SECTION_IDS.parallax}
      aria-labelledby="perspectives-heading"
      className="relative overflow-hidden py-20 text-paper md:py-44"
    >
      {/* Стационарные вертикальные зоны ambient-фона по рядам галереи (без джиттера параллакса) */}
      {ambientTop && (
        <div
          aria-hidden="true"
          data-ambient-zone="true"
          data-ambient-src={ambientTop.thumb || ambientTop.src}
          data-ambient-mono={ambientTop.mono ? "true" : undefined}
          data-ambient-position={ambientTop.position ?? "50% 26%"}
          className="pointer-events-none absolute inset-x-0 top-[22%] h-px"
        />
      )}
      {ambientMid && (
        <div
          aria-hidden="true"
          data-ambient-zone="true"
          data-ambient-src={ambientMid.thumb || ambientMid.src}
          data-ambient-mono={ambientMid.mono ? "true" : undefined}
          data-ambient-position={ambientMid.position ?? "50% 28%"}
          className="pointer-events-none absolute inset-x-0 top-[53%] h-px"
        />
      )}
      {ambientLow && (
        <div
          aria-hidden="true"
          data-ambient-zone="true"
          data-ambient-src={ambientLow.thumb || ambientLow.src}
          data-ambient-mono={ambientLow.mono ? "true" : undefined}
          data-ambient-position={ambientLow.position ?? "50% 50%"}
          className="pointer-events-none absolute inset-x-0 top-[84%] h-px"
        />
      )}
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="mb-14 text-center md:mb-24">
          <h2
            id="perspectives-heading"
            className="font-serif text-[clamp(2rem,4.4vw,3.6rem)] font-normal uppercase tracking-[0.04em] text-paper"
          >
            {site.additionalHeading}
          </h2>
          <p className="mx-auto mt-3 max-w-md font-sans text-sm font-light leading-relaxed text-paper/60">
            {site.additionalSubtitle}
          </p>
        </div>

        {/* 3-колоночный встречный скролл-параллакс на мобильном и десктопе */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 md:gap-6 lg:gap-8">
          {columns.map((col, colIdx) => (
            <motion.div
              key={colIdx}
              style={enableParallax ? { y: columnMotion[colIdx] } : undefined}
              className={`flex flex-col gap-2.5 will-change-transform sm:gap-4 md:gap-6 lg:gap-8 ${
                colIdx === 1 ? "mt-8 sm:mt-12 md:mt-16" : ""
              }`}
            >
              {col.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => handleOpen(photo)}
                  aria-label={`Open ${photo.title}`}
                  className="pressable group relative aspect-[3/4] w-full overflow-hidden rounded-none bg-canvas/40 text-left"
                >
                  <img
                    src={photo.thumb || photo.src}
                    srcSet={photo.srcSet}
                    sizes="(max-width: 768px) 33vw, 30vw"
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
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden items-center justify-end p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:flex">
                    <span className="eyebrow text-paper/80">{ui.additional.view}</span>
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
