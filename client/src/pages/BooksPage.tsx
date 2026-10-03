import { useEffect, useState } from "react";
import { fetchBooks } from "../api/client";
import type { Book } from "../types";
import { BookCard } from "../components/BookCard";

export function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBooks()
      .then(setBooks)
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="section pattern-bg">
      <div className="container">
        <span className="section-tag">المكتبة الكاملة</span>
        <h1 className="section-title">كتب سلسلة زدني علمًا وخلقًا</h1>
        <p className="section-lead" style={{ marginBottom: "2.5rem" }}>
          {loading
            ? "جاري التحميل…"
            : `${books.length} كتاب منشور — الهدف 12 كتابًا في السلسلة الكاملة.`}
        </p>
        {!loading && books.length === 0 ? (
          <div className="glass-card" style={{ padding: "2rem" }}>
            لا توجد كتب منشورة بعد. يمكن للمشرف نشرها من لوحة الإدارة.
          </div>
        ) : (
          <div className="books-grid">
            {books.map((b, i) => (
              <BookCard key={b.id} book={b} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
