export function PageLoader({ label = "جاري التحميل", inline = false }: { label?: string; inline?: boolean }) {
  return (
    <div className={`page-loader${inline ? " page-loader--inline" : ""}`} role="status" aria-label={label}>
      <span className="page-loader__spinner" aria-hidden="true" />
    </div>
  );
}
