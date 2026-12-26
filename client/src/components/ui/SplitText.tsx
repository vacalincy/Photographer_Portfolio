import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@/constants";

export type SplitTextSegment = {
  text: string;
  className?: string;
};

type SplitTextTag = "h1" | "h2" | "h3" | "p" | "span";

type SplitTextProps = {
  as?: SplitTextTag;
  id?: string;
  text?: string;
  segments?: readonly SplitTextSegment[];
  className?: string;
  trigger?: "mount" | "inView";
  delay?: number;
  stagger?: number;
  duration?: number;
  viewportAmount?: number;
};

const MOTION_TAGS = {
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
  span: motion.span,
} as const;

export default function SplitText({
  as = "h2",
  id,
  text,
  segments,
  className,
  trigger = "inView",
  delay = 0,
  stagger = 0.024,
  duration = 0.54,
  viewportAmount = 0.2,
}: SplitTextProps) {
  const reduced = Boolean(useReducedMotion());
  const MotionTag = MOTION_TAGS[as];
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, {
    once: true,
    amount: viewportAmount,
  });
  const shouldShow = trigger === "mount" || isInView;

  const resolvedSegments: readonly SplitTextSegment[] =
    segments ?? (text ? [{ text }] : []);
  const fullText = resolvedSegments.map((s) => s.text).join("");

  if (reduced) {
    return (
      <MotionTag
        id={id}
        initial={{ opacity: 0 }}
        {...(trigger === "mount"
          ? { animate: { opacity: 1 } }
          : {
              whileInView: { opacity: 1 },
              viewport: { once: true, amount: viewportAmount },
            })}
        transition={{ duration: 0.2 }}
        className={className}
      >
        {resolvedSegments.map((seg, idx) =>
          seg.className ? (
            <span key={idx} className={seg.className}>
              {seg.text}
            </span>
          ) : (
            <span key={idx}>{seg.text}</span>
          ),
        )}
      </MotionTag>
    );
  }

  let runningCharIndex = 0;

  return (
    <MotionTag
      ref={containerRef as never}
      id={id}
      initial="hidden"
      animate={shouldShow ? "visible" : "hidden"}
      className={className}
    >
      <span className="sr-only">{fullText}</span>
      <span aria-hidden="true">
        {resolvedSegments.map((seg, segIdx) => {
          const tokens = seg.text.split(/(\s+)/);
          return tokens.map((token, tokIdx) => {
            if (!token) return null;
            if (/^\s+$/.test(token)) {
              return <span key={`${segIdx}-sp-${tokIdx}`}> </span>;
            }

            const chars = Array.from(token);
            return (
              <span
                key={`${segIdx}-w-${tokIdx}`}
                className={`inline-block overflow-hidden whitespace-nowrap align-bottom px-[0.04em] py-[0.16em] -mx-[0.04em] -my-[0.16em] ${
                  seg.className ?? ""
                }`}
              >
                {chars.map((char, charIdx) => {
                  const order = runningCharIndex++;
                  return (
                    <motion.span
                      key={charIdx}
                      variants={{
                        hidden: { y: "82%", opacity: 0 },
                        visible: {
                          y: "0%",
                          opacity: 1,
                          transition: {
                            duration,
                            delay: delay + Math.min(order * stagger, 0.45),
                            ease: EASE_OUT,
                          },
                        },
                      }}
                      className="inline-block will-change-transform"
                    >
                      {char}
                    </motion.span>
                  );
                })}
              </span>
            );
          });
        })}
      </span>
    </MotionTag>
  );
}
