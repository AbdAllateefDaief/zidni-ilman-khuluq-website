import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { mediaUrl, resizedImage } from "../api/client";
import { useCoverTone } from "../lib/coverTone";
import { formatBookNumber } from "../lib/formatBookNumber";
import type { Book } from "../types";

type Props = {
  book: Book;
  variant?: "card" | "hero" | "detail";
  face?: "front" | "back";
  index?: number;
  linkToDetail?: boolean;
  /** للأغلفة الظاهرة أول تحميل الصفحة، حتى لا يتأخر ظهورها */
  eager?: boolean;
};

export function BookMockup({
  book,
  variant = "card",
  face = "front",
  linkToDetail = true,
  eager = false,
}: Props) {
  const isBack = face === "back";
  const cover = mediaUrl(isBack ? book.coverBack : book.coverFront);
  const tone = useCoverTone(cover && resizedImage(cover, 160).src, isBack ? "left" : "right");
  const isHero = variant === "hero";
  // المقاس المعروض فعليًا: 67–90px في العرض، نحو 187px في البطاقات، 132–204px في صفحة الكتاب
  const image = cover ? resizedImage(cover, isHero ? 160 : 320) : null;
  const sizes = isHero
    ? "(max-width: 1100px) 72px, 90px"
    : variant === "card"
      ? "(max-width: 560px) 104px, 180px"
      : "(max-width: 900px) 136px, 204px";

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

  const inner = (
    <div className={shellClass} style={style as CSSProperties}>
      <div className="book-mockup__shadow" aria-hidden="true" />
      <div className="book-mockup__volume">
        <div className="book-mockup__cover">
          {image ? (
            <img
              src={image.src}
              srcSet={image.srcSet}
              sizes={sizes}
              alt={
                isBack ? `ظهر ${book.title}` : book.title
              }
              loading={isHero || eager ? "eager" : "lazy"}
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
    </div>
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
