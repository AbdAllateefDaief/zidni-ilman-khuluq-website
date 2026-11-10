import { Link } from "react-router-dom";
import { bookAppLink } from "../lib/appLinks";
import { descriptionExcerpt } from "../lib/bookDescription";
import type { Book } from "../types";
import { BookMockup } from "./BookMockup";
import { IconChevron } from "./Icons";
import { Reveal } from "./Reveal";

type Props = {
  book: Book;
  index?: number;
  /** 2 حين تكون البطاقات مباشرة تحت عنوان الصفحة الرئيسي */
  headingLevel?: 2 | 3;
  /** البطاقات الأولى في الشاشة: تحمّل فورًا وتظهر بلا حركة */
  eager?: boolean;
};

export function BookCard({ book, index = 0, headingLevel = 3, eager = false }: Props) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const app = bookAppLink(book);
  const card = (
      <article className="book-card glass-panel glass-panel--book">
        <Link className="book-card-mockup-zone" to={`/books/${book.slug}`} tabIndex={-1} aria-hidden="true">
          <BookMockup book={book} variant="card" linkToDetail={false} eager={eager} />
        </Link>
        <div className="book-body">
          <Heading>{book.title}</Heading>
          <p>{descriptionExcerpt(book.description)}</p>
          <div className={`book-actions${app ? " book-actions--with-app" : ""}`}>
            <Link className="btn btn-primary btn-sm book-actions__btn" to={`/books/${book.slug}`}>
              التفاصيل
              <IconChevron size={16} className="btn-arrow" />
            </Link>
            {app && (
              <a
                className={`btn btn-play btn-play--${app.type} btn-sm btn-play--card book-actions__btn`}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={app.label}
              >
                <app.Icon size={18} className="btn-play--card__glyph" aria-hidden="true" />
                <span className="btn-play--card__label">{app.cardLabel}</span>
              </a>
            )}
          </div>
        </div>
      </article>
  );
  return eager ? card : <Reveal delay={index * 0.06}>{card}</Reveal>;
}
