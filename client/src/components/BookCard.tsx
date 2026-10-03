import { Link } from "react-router-dom";
import type { Book } from "../types";
import { mediaUrl } from "../api/client";

export function BookCard({ book }: { book: Book }) {
  const cover = mediaUrl(book.coverFront);

  return (
    <article className="book-card">
      <div className="book-cover">
        {cover ? (
          <img src={cover} alt={`غلاف ${book.title}`} loading="lazy" />
        ) : (
          <span className="book-cover-placeholder">ز</span>
        )}
      </div>
      <div className="book-body">
        <h3>{book.title}</h3>
        <p>{book.description}</p>
        <div className="book-actions">
          <Link className="btn btn-primary btn-sm" to={`/books/${book.slug}`}>
            التفاصيل
          </Link>
          {book.googlePlayUrl && (
            <a
              className="btn btn-gold btn-sm"
              href={book.googlePlayUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Play
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
