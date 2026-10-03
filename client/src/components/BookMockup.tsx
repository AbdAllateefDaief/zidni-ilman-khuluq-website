import { motion } from "framer-motion";
import type { CSSProperties, ElementType } from "react";
import { Link } from "react-router-dom";
import { mediaUrl } from "../api/client";
import { useCoverTone } from "../lib/coverTone";
import { formatBookNumber } from "../lib/formatBookNumber";
import type { Book } from "../types";

type Props = {
  book: Book;
  variant?: "card" | "hero" | "detail";
  face?: "front" | "back";
  index?: number;
  linkToDetail?: boolean;
};

export function BookMockup({
  book,
  variant = "card",
  face = "front",
  linkToDetail = true,
}: Props) {
  const isBack = face === "back";
  const cover = mediaUrl(isBack ? book.coverBack : book.coverFront);
  const tone = useCoverTone(cover, isBack ? "left" : "right");
  const isHero = variant === "hero";
  const useMotion = isHero || variant === "card";

  const style: Record<string, string | number> = {};
  if (tone) {
    style["--spine"] = tone.base;
    style["--spine-dark"] = tone.dark;
    style["--spine-light"] = tone.light;
    style["--cover-ratio"] = tone.ratio;
  }

  const shellClass = [
    "book-mockup",
    `book-mockup--${variant}`,
    isBack ? "book-mockup--back" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const Shell: ElementType = useMotion ? motion.div : "div";
  const shellProps = useMotion
    ? {
        whileHover: isHero ? { y: -12, scale: 1.05 } : { y: -8 },
        transition: { type: "spring" as const, stiffness: 260, damping: 22 },
      }
    : {};

  const inner = (
    <Shell className={shellClass} style={style as CSSProperties} {...shellProps}>
      <div className="book-mockup__shadow" aria-hidden="true" />
      <div className="book-mockup__volume">
        <div className="book-mockup__cover">
          {cover ? (
            <img
              src={cover}
              alt={
                isBack ? `ظهر ${book.title}` : book.title
              }
              loading={isHero ? "eager" : "lazy"}
              decoding="async"
            />
          ) : (
            <span className="book-mockup__placeholder">ز</span>
          )}
          <span className="book-mockup__hinge" aria-hidden="true" />
          <span className="book-mockup__sheen" aria-hidden="true" />
          {variant === "card" && !isBack && (
            <span className="book-mockup__badge" title={`الكتاب ${book.sortOrder}`}>
              {formatBookNumber(book.sortOrder)}
            </span>
          )}
        </div>
        <div className="book-mockup__spine" aria-hidden="true" />
      </div>
    </Shell>
  );

  if (linkToDetail && book.slug && !isBack) {
    return (
      <Link to={`/books/${book.slug}`} className="book-mockup-link" aria-label={book.title}>
        {inner}
      </Link>
    );
  }
  return inner;
}
