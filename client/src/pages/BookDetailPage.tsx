import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiError, fetchBook, mediaUrl } from "../api/client";
import type { Book } from "../types";
import { BookDescription } from "../components/BookDescription";
import { BookMockup } from "../components/BookMockup";
import { IconChevron, IconPhone, IconWhatsappBrand } from "../components/Icons";
import { PageLoader } from "../components/PageLoader";
import { Reveal } from "../components/Reveal";
import { bookAppLink, bookPdfLink } from "../lib/appLinks";
import { SUPERVISOR_PHONE_TEL, whatsappLink } from "../lib/contact";
import { formatBookNumber } from "../lib/formatBookNumber";
import { usePageTitle } from "../lib/usePageTitle";

type LoadResult = { slug: string; book: Book | null; error: string; notFound: boolean };

export function BookDetailPage() {
  const { slug } = useParams();
  const [result, setResult] = useState<LoadResult | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    fetchBook(slug)
      .then((book) => {
        if (alive) setResult({ slug, book, error: "", notFound: false });
      })
      .catch((e: Error) => {
        if (!alive) return;
        const notFound = e instanceof ApiError && e.status === 404;
        setResult({ slug, book: null, error: e.message, notFound });
      });
    return () => {
      alive = false;
    };
  }, [slug, attempt]);

  // نتيجة كتاب سابق لا تُعرض لحظة الانتقال إلى كتاب آخر
  const current = result?.slug === slug ? result : null;
  const book = current?.book ?? null;
  usePageTitle(book?.title ?? (current?.notFound ? "الكتاب غير موجود" : null));

  if (current && !book) {
    return (
      <section className="section pattern-bg">
        <div className="container">
          <div className="state-card glass-card" role="alert">
            <h1 className="state-card__title">
              {current.notFound ? "الكتاب غير موجود" : "تعذّر تحميل الكتاب"}
            </h1>
            <p>{current.notFound ? "ربما تغيّر رابط الكتاب أو لم يُنشر بعد." : current.error}</p>
            <div className="hero-actions-row state-card__actions">
              {!current.notFound && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setResult(null);
                    setAttempt((n) => n + 1);
                  }}
                >
                  إعادة المحاولة
                </button>
              )}
              <Link className="btn btn-ghost" to="/books">
                العودة للكتب
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!book) {
    return <PageLoader label="جاري تحميل الكتاب" />;
  }

  const hasBack = Boolean(mediaUrl(book.coverBack));
  const app = bookAppLink(book);
  const pdf = bookPdfLink(book);

  return (
    <section className="section section--detail pattern-bg">
      <div className="container">
        <Link className="back-link" to="/books">
          <IconChevron dir="right" size={18} />
          جميع الكتب
        </Link>
        <div className="book-detail-grid">
          <Reveal>
            <div className="book-detail-covers glass-panel">
              <figure className="book-detail-cover-figure">
                <BookMockup book={book} variant="detail" face="front" linkToDetail={false} eager />
                <figcaption>الغلاف الأمامي</figcaption>
              </figure>
              {hasBack && (
                <figure className="book-detail-cover-figure">
                  <BookMockup book={book} variant="detail" face="back" linkToDetail={false} eager />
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
              {app && (
                <a
                  className={`btn btn-play btn-play--${app.type}`}
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="btn-play__icon" aria-hidden="true">
                    <app.Icon size={16} />
                  </span>
                  {app.label}
                </a>
              )}
              {pdf && (
                <a
                  className={`btn btn-play btn-play--${pdf.type}`}
                  href={pdf.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="btn-play__icon" aria-hidden="true">
                    <pdf.Icon size={16} />
                  </span>
                  {pdf.label}
                </a>
              )}
              <a
                className="btn btn-whatsapp"
                href={whatsappLink(`السلام عليكم، أرغب بالاستفسار عن كتاب «${book.title}»`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconWhatsappBrand size={18} />
                استفسار عبر واتساب
              </a>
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
