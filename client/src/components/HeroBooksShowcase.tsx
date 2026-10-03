import { motion, useReducedMotion } from "framer-motion";
import type { Book } from "../types";
import { BookMockup } from "./BookMockup";
import { IconStar8 } from "./Icons";

export function HeroBooksShowcase({ books }: { books: Book[] }) {
  const reduceMotion = useReducedMotion();
  const showcase = books.slice(0, 5);

  if (showcase.length === 0) {
    return (
      <div className="hero-showcase hero-showcase--empty glass-card">
        <p>جاري تحميل الكتب…</p>
      </div>
    );
  }

  const mid = (showcase.length - 1) / 2;

  return (
    <motion.div
      className="hero-showcase"
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="hero-showcase__glow" aria-hidden="true" />
      <div className="hero-showcase__stage glass-panel glass-panel--hero">
        <div className="hero-showcase__shelf" aria-hidden="true" />
        {showcase.map((book, i) => {
          const offset = i - mid;
          return (
            <motion.div
              key={book.id}
              className="hero-showcase__item"
              style={{ zIndex: 10 - Math.round(Math.abs(offset)), transformOrigin: "50% 100%" }}
              initial={reduceMotion ? false : { opacity: 0, y: 48, rotate: 0 }}
              animate={{ opacity: 1, y: Math.abs(offset) * 3, rotate: offset * 3 }}
              transition={{ delay: 0.1 * i, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <BookMockup book={book} variant="hero" />
            </motion.div>
          );
        })}
      </div>
      <p className="hero-showcase__hint">
        <IconStar8 size={14} />
        اضغط على أي غلاف لعرض تفاصيل الكتاب
      </p>
    </motion.div>
  );
}
