import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchBook, mediaUrl } from "../api/client";
import type { Book } from "../types";
import { BookDescription } from "../components/BookDescription";
import { BookMockup } from "../components/BookMockup";
import { IconChevron, IconGooglePlayBrand, IconPhone } from "../components/Icons";
import { Reveal } from "../components/Reveal";
import { SUPERVISOR_PHONE_TEL } from "../lib/contact";
import { formatBookNumber } from "../lib/formatBookNumber";

export function BookDetailPage() {
  const { slug } = useParams();
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    fetchBook(slug)
      .then(setBook)
      .catch((e: Error) => setError(e.message));
  }, [slug]);

  if (error) {
    return (
      <section className="section container">
        <p className="error-banner">{error}</p>
        <Link className="back-link" to="/books">
          <IconChevron dir="right" size={18} />
          العودة للكتب
        </Link>
      </section>
    );
  }

  if (!book) {
    return (
      <section className="section container">
        <p>جاري التحميل…</p>
      </section>
    );
  }

  const hasBack = Boolean(mediaUrl(book.coverBack));

  return (
    <section className="section pattern-bg">
      <div className="container">
        <Link className="back-link" to="/books">
          <IconChevron dir="right" size={18} />
          جميع الكتب
        </Link>
        <div className="book-detail-grid">
          <Reveal>
            <div className="book-detail-covers glass-panel">
              <figure className="book-detail-cover-figure">
                <BookMockup book={book} variant="detail" face="front" linkToDetail={false} />
                <figcaption>الغلاف الأمامي</figcaption>
              </figure>
              {hasBack && (
                <figure className="book-detail-cover-figure">
                  <BookMockup book={book} variant="detail" face="back" linkToDetail={false} />
                  <figcaption>الغلاف الخلفي</figcaption>
                </figure>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <span className="section-tag">الكتاب {formatBookNumber(book.sortOrder)}</span>
            <h1 className="section-title">{book.title}</h1>
            <BookDescription text={book.description} />
            <div className="hero-actions-row">
              {book.googlePlayUrl && (
                <a
                  className="btn btn-play"
                  href={book.googlePlayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="btn-play__icon" aria-hidden="true">
                    <IconGooglePlayBrand size={16} />
                  </span>
                  التطبيق على Google Play
                </a>
              )}
              <a className="btn btn-ghost" href={SUPERVISOR_PHONE_TEL}>
                <IconPhone size={18} />
                استفسار هاتفي
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
