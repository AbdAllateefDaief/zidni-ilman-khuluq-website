import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchBook, mediaUrl } from "../api/client";
import type { Book } from "../types";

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
        <Link to="/books">← العودة للكتب</Link>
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

  const front = mediaUrl(book.coverFront);
  const back = mediaUrl(book.coverBack);

  return (
    <section className="section pattern-bg">
      <div className="container">
        <Link to="/books" style={{ color: "var(--maroon)", fontWeight: 700 }}>
          ← جميع الكتب
        </Link>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "2.5rem",
            marginTop: "1.5rem",
            alignItems: "start",
          }}
        >
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            {front && (
              <img
                src={front}
                alt={`غلاف ${book.title}`}
                style={{
                  width: "min(240px, 45vw)",
                  borderRadius: "var(--radius-sm)",
                  boxShadow: "var(--shadow)",
                }}
              />
            )}
            {back && (
              <img
                src={back}
                alt={`ظهر ${book.title}`}
                style={{
                  width: "min(240px, 45vw)",
                  borderRadius: "var(--radius-sm)",
                  boxShadow: "var(--shadow-soft)",
                }}
              />
            )}
          </div>
          <div>
            <span className="section-tag">كتاب #{book.sortOrder}</span>
            <h1 className="section-title">{book.title}</h1>
            <p style={{ color: "var(--muted)", whiteSpace: "pre-wrap" }}>{book.description}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.5rem" }}>
              {book.googlePlayUrl && (
                <a
                  className="btn btn-gold"
                  href={book.googlePlayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  تحميل التطبيق من Google Play
                </a>
              )}
              <a className="btn btn-ghost" href="tel:0968346818">
                استفسار: 0968346818
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
