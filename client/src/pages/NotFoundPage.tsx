import { Link } from "react-router-dom";
import { usePageTitle } from "../lib/usePageTitle";

export function NotFoundPage() {
  usePageTitle("الصفحة غير موجودة");

  return (
    <section className="section pattern-bg">
      <div className="container">
        <div className="state-card glass-card">
          <p className="state-card__code" aria-hidden="true">
            ٤٠٤
          </p>
          <h1 className="state-card__title">الصفحة غير موجودة</h1>
          <p>ربما تغيّر الرابط أو كُتب بشكل غير صحيح.</p>
          <div className="hero-actions-row state-card__actions">
            <Link className="btn btn-primary" to="/">
              العودة للرئيسية
            </Link>
            <Link className="btn btn-ghost" to="/books">
              استعرض الكتب
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
