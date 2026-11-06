import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LOGO_SQUARE } from "../lib/brand";
import type { LoadStatus } from "../lib/useBooks";
import type { Book } from "../types";
import { BookMockup } from "./BookMockup";
import { IconChevron, IconStar8 } from "./Icons";

const DESKTOP_VISIBLE = 4;
const MOBILE_VISIBLE = 3;
const MOBILE_MQ = "(max-width: 1100px)";
const ITEM_GAP = 12;

const SLIDE_EASE = [0.22, 1, 0.36, 1] as const;

function useVisibleCount() {
  const [count, setCount] = useState(() =>
    window.matchMedia(MOBILE_MQ).matches ? MOBILE_VISIBLE : DESKTOP_VISIBLE
  );

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MQ);
    const sync = () => setCount(mq.matches ? MOBILE_VISIBLE : DESKTOP_VISIBLE);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return count;
}

function itemMotion(
  index: number,
  start: number,
  visibleCount: number,
  reduceMotion: boolean
) {
  const rel = index - start;
  const mid = (visibleCount - 1) / 2;

  if (rel >= 0 && rel < visibleCount) {
    const offset = rel - mid;
    return {
      opacity: 1,
      scale: 1,
      rotate: reduceMotion ? 0 : offset * 1.5,
      y: reduceMotion ? 0 : Math.abs(offset) * 1.5,
      zIndex: 10 - Math.round(Math.abs(offset)),
    };
  }

  // الشفافية فقط للكتاب الخارج من اليسار، لا للكتاب الأول على اليمين
  if (rel === visibleCount) {
    return {
      opacity: 0.38,
      scale: 0.92,
      rotate: reduceMotion ? 0 : -5,
      y: 6,
      zIndex: 1,
    };
  }

  return {
    opacity: 0,
    scale: 0.88,
    rotate: 0,
    y: 8,
    zIndex: 0,
  };
}

export function HeroBooksShowcase({ books, status }: { books: Book[]; status: LoadStatus }) {
  const reduceMotion = useReducedMotion() ?? false;
  const visibleCount = useVisibleCount();
  const sorted = useMemo(
    () => [...books].sort((a, b) => a.sortOrder - b.sortOrder),
    [books]
  );
  const [requestedStart, setStart] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(120);

  const maxStart = Math.max(0, sorted.length - visibleCount);
  const canSlide = sorted.length > visibleCount;
  const start = Math.min(requestedStart, maxStart);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const firstItem = viewport?.querySelector<HTMLElement>(".hero-showcase__item");
    if (!viewport || !firstItem) return;

    const measure = () => {
      setStep(firstItem.offsetWidth + ITEM_GAP);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(firstItem);
    return () => ro.disconnect();
  }, [sorted.length, visibleCount]);

  if (sorted.length === 0) {
    if (status === "loading") {
      return (
        <div className="hero-showcase hero-showcase--empty glass-card" role="status" aria-label="جاري تحميل الكتب">
          <span className="page-loader__spinner" aria-hidden="true" />
        </div>
      );
    }
    return (
      <div className="hero-showcase hero-showcase--empty glass-card">
        <img className="hero-showcase__logo" src={LOGO_SQUARE} alt="" />
      </div>
    );
  }

  return (
    <motion.div
      className="hero-showcase"
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: SLIDE_EASE }}
    >
      <div className="hero-showcase__glow" aria-hidden="true" />
      <div className="hero-showcase__carousel">
        {canSlide && (
          <button
            type="button"
            className="hero-showcase__nav hero-showcase__nav--right"
            aria-label="الكتب التالية"
            disabled={start >= maxStart}
            onClick={() => setStart(Math.min(maxStart, start + 1))}
          >
            <IconChevron dir="right" size={22} />
          </button>
        )}

        <div className="hero-showcase__stage glass-panel glass-panel--hero">
          <div className="hero-showcase__shelf" aria-hidden="true" />
          <div className="hero-showcase__viewport" ref={viewportRef}>
            {sorted.map((book, i) => {
              const vis = itemMotion(i, start, visibleCount, reduceMotion);
              const onStage = i >= start && i < start + visibleCount;
              // نقص المسافة عن الحافة اليمنى = الكتاب القادم من اليسار يتحرك يميناً ويظهر
              const fromRight = (i - start) * step;
              return (
                <motion.div
                  key={book.id}
                  className="hero-showcase__item"
                  inert={!onStage}
                  style={{
                    transformOrigin: "50% 100%",
                    zIndex: vis.zIndex,
                    pointerEvents: onStage ? undefined : "none",
                  } as CSSProperties}
                  animate={{
                    right: fromRight,
                    opacity: vis.opacity,
                    scale: vis.scale,
                    rotate: vis.rotate,
                    y: vis.y,
                  }}
                  transition={{ duration: 0.5, ease: SLIDE_EASE }}
                >
                  <BookMockup book={book} variant="hero" />
                </motion.div>
              );
            })}
          </div>
        </div>

        {canSlide && (
          <button
            type="button"
            className="hero-showcase__nav hero-showcase__nav--left"
            aria-label="الكتب السابقة"
            disabled={start <= 0}
            onClick={() => setStart(Math.max(0, start - 1))}
          >
            <IconChevron dir="left" size={22} />
          </button>
        )}
      </div>

      <p className="hero-showcase__hint">
        <IconStar8 size={14} />
        {canSlide
          ? "استخدم الأسهم لاستعراض جميع الكتب، أو اضغط على الغلاف للتفاصيل"
          : "اضغط على أي غلاف لعرض تفاصيل الكتاب"}
      </p>
    </motion.div>
  );
}
