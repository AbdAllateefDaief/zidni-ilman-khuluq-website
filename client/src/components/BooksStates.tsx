export function BooksSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="books-grid" role="status" aria-label="جاري تحميل الكتب">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="book-skeleton glass-panel" aria-hidden="true">
          <span className="book-skeleton__cover" />
          <span className="book-skeleton__line" />
          <span className="book-skeleton__line book-skeleton__line--short" />
        </div>
      ))}
    </div>
  );
}

export function BooksError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="state-card glass-card" role="alert">
      <h3 className="state-card__title">تعذّر تحميل الكتب</h3>
      <p>حدثت مشكلة مؤقتة في الاتصال. يُرجى المحاولة مرة أخرى.</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        إعادة المحاولة
      </button>
    </div>
  );
}

export function BooksEmpty() {
  return (
    <div className="state-card glass-card">
      <h3 className="state-card__title">الكتب في طريقها إليكم</h3>
      <p>لم تُنشر كتب بعد، تابعونا قريبًا بإذن الله.</p>
    </div>
  );
}
