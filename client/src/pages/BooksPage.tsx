import { BookCard } from "../components/BookCard";
import { BooksEmpty, BooksError, BooksSkeleton } from "../components/BooksStates";
import { SERIES_TOTAL } from "../lib/brand";
import { formatPublishedCount } from "../lib/formatBookCount";
import { useBooks } from "../lib/useBooks";
import { usePageTitle } from "../lib/usePageTitle";

export function BooksPage() {
  const { books, status, retry } = useBooks();
  usePageTitle("مكتبة الكتب");

  return (
    <section className="section pattern-bg">
      <div className="container">
        <span className="section-tag">المكتبة الكاملة</span>
        <h1 className="section-title">كتب سلسلة زدني علمًا وخلقًا</h1>
        <p className="section-lead section-lead-bottom">
          {status === "ready" && books.length > 0
            ? `${formatPublishedCount(books.length)} من أصل ${SERIES_TOTAL} كتابًا في السلسلة الكاملة.`
            : `تضم السلسلة الكاملة ${SERIES_TOTAL} كتابًا.`}
        </p>
        {status === "loading" && <BooksSkeleton count={9} />}
        {status === "error" && <BooksError onRetry={retry} />}
        {status === "ready" && books.length === 0 && <BooksEmpty />}
        {status === "ready" && books.length > 0 && (
          <div className="books-grid">
            {books.map((b, i) => (
              <BookCard key={b.id} book={b} index={i} headingLevel={2} eager={i < 3} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
