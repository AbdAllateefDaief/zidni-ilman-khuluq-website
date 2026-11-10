import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import {
  adminDeleteBook,
  adminFetchBooks,
  adminSaveBook,
  ApiError,
  mediaUrl,
} from "../api/client";
import { PageLoader } from "../components/PageLoader";
import { AdminToolbar } from "../components/AdminToolbar";
import { useAuth } from "../context/AuthContext";
import { BookLinkField } from "../components/BookLinkField";
import { APP_TYPES, bookAppLink, bookPdfLink, detectLinkType, PDF_TYPES } from "../lib/appLinks";
import { SERIES_TOTAL } from "../lib/brand";
import { usePageTitle } from "../lib/usePageTitle";
import type { AppType, Book, PdfType } from "../types";

const emptyForm = {
  title: "",
  description: "",
  sortOrder: "",
  // بلا نوع افتراضي: يختار المشرف المنصة بنفسه
  appUrl: "",
  appType: "" as AppType | "",
  pdfUrl: "",
  pdfType: "" as PdfType | "",
  published: true,
};

export function AdminDashboardPage() {
  const { token, logout } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [coverFront, setCoverFront] = useState<File | null>(null);
  const [coverBack, setCoverBack] = useState<File | null>(null);
  const [fileInputsKey, setFileInputsKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  usePageTitle("إدارة الكتب");

  const showError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        return;
      }
      setError(err instanceof Error ? err.message : fallback);
    },
    [logout]
  );

  const load = useCallback(() => {
    return adminFetchBooks()
      .then(setBooks)
      .catch((err: unknown) => showError(err, "تعذّر تحميل الكتب"))
      .finally(() => setLoading(false));
  }, [showError]);

  useEffect(() => {
    if (token) void load();
  }, [load, token]);

  if (!token) return <Navigate to="/admin/login" replace />;

  const publishedCount = books.filter((b) => b.published).length;
  const draftCount = books.length - publishedCount;
  const linkCount = books.filter((b) => b.appUrl || b.pdfUrl).length;
  const nextOrder = books.reduce((max, b) => Math.max(max, b.sortOrder), 0) + 1;
  const editingBook = books.find((b) => b.id === editId) ?? null;

  function clearFiles() {
    setCoverFront(null);
    setCoverBack(null);
    setFileInputsKey((k) => k + 1);
  }

  function startEdit(book: Book) {
    setEditId(book.id);
    setForm({
      title: book.title,
      description: book.description,
      sortOrder: String(book.sortOrder),
      appUrl: book.appUrl ?? "",
      appType: book.appUrl ? (book.appType ?? detectLinkType(book.appUrl, APP_TYPES) ?? "") : "",
      pdfUrl: book.pdfUrl ?? "",
      pdfType: book.pdfUrl ? (book.pdfType ?? detectLinkType(book.pdfUrl, PDF_TYPES) ?? "") : "",
      published: book.published,
    });
    clearFiles();
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditId(null);
    setForm(emptyForm);
    clearFiles();
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setError("");
    setMessage("");
    if (form.appUrl.trim() && !form.appType) {
      setError("اختر نوع رابط التطبيق: Google Play أو تلغرام أو Google Drive");
      return;
    }
    if (form.pdfUrl.trim() && !form.pdfType) {
      setError("اختر نوع رابط الكتاب (PDF): تلغرام أو Google Drive");
      return;
    }
    setSaving(true);
    const data = new FormData();
    data.append("title", form.title);
    data.append("description", form.description);
    data.append("sortOrder", form.sortOrder || String(nextOrder));
    data.append("published", String(form.published));
    // يُرسل فارغًا أيضًا حتى يمكن حذف رابط سابق
    data.append("appUrl", form.appUrl.trim());
    data.append("appType", form.appUrl.trim() ? form.appType : "");
    data.append("pdfUrl", form.pdfUrl.trim());
    data.append("pdfType", form.pdfUrl.trim() ? form.pdfType : "");
    if (coverFront) data.append("coverFront", coverFront);
    if (coverBack) data.append("coverBack", coverBack);

    try {
      await adminSaveBook(data, editId ?? undefined);
      setMessage(editId ? "تم تحديث الكتاب" : "تمت إضافة الكتاب");
      resetForm();
      await load();
    } catch (err) {
      showError(err, "تعذّر حفظ الكتاب");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(book: Book) {
    if (!confirm(`حذف كتاب «${book.title}» نهائيًا؟`)) return;
    setError("");
    setMessage("");
    try {
      await adminDeleteBook(book.id);
      if (editId === book.id) resetForm();
      setMessage("تم حذف الكتاب");
      await load();
    } catch (err) {
      showError(err, "تعذّر الحذف");
    }
  }

  return (
    <div className="admin-layout">
      <div className="admin-panel">
        <AdminToolbar
          title="إدارة الكتب"
          subtitle={`${books.length} من ${SERIES_TOTAL} كتابًا مسجّلة`}
        />

        <div className="admin-stats" aria-label="ملخص المكتبة">
          <div className="admin-stat glass-card">
            <span className="admin-stat__value">{books.length}</span>
            <span className="admin-stat__label">كتب مسجّلة</span>
          </div>
          <div className="admin-stat glass-card">
            <span className="admin-stat__value">{publishedCount}</span>
            <span className="admin-stat__label">منشور ({draftCount} مسودة)</span>
          </div>
          <div className="admin-stat glass-card">
            <span className="admin-stat__value">{linkCount}</span>
            <span className="admin-stat__label">كتب لها رابط</span>
          </div>
        </div>

        <div className="glass-card admin-card admin-card--form">
          <h2>{editingBook ? `تعديل: ${editingBook.title}` : "كتاب جديد"}</h2>
          {message && (
            <div className="success-banner" role="status">
              {message}
            </div>
          )}
          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}
          <form className="form-grid" onSubmit={onSubmit}>
            <label>
              عنوان الكتاب
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                minLength={2}
              />
            </label>
            <label>
              الترتيب
              <input
                type="number"
                min={1}
                max={999}
                placeholder={String(nextOrder)}
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
              />
            </label>
            <label>
              الوصف
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={10}
                required
                minLength={10}
              />
            </label>
            <BookLinkField
              legend="رابط تطبيق الكتاب (اختياري)"
              name="appType"
              types={APP_TYPES}
              url={form.appUrl}
              type={form.appType}
              onChange={({ url, type }) => setForm({ ...form, appUrl: url, appType: type })}
            />
            <BookLinkField
              legend="رابط الكتاب الإلكتروني PDF (اختياري)"
              name="pdfType"
              types={PDF_TYPES}
              url={form.pdfUrl}
              type={form.pdfType}
              onChange={({ url, type }) => setForm({ ...form, pdfUrl: url, pdfType: type })}
            />
            <label>
              غلاف — واجهة
              <input
                key={`front-${fileInputsKey}`}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                onChange={(e) => setCoverFront(e.target.files?.[0] ?? null)}
              />
              {editingBook?.coverFront && (
                <span className="form-current-cover">
                  <img src={mediaUrl(editingBook.coverFront)!} alt="" />
                  الغلاف الحالي — يبقى إن لم تختر صورة جديدة
                </span>
              )}
            </label>
            <label>
              غلاف — ظهر
              <input
                key={`back-${fileInputsKey}`}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                onChange={(e) => setCoverBack(e.target.files?.[0] ?? null)}
              />
              {editingBook?.coverBack && (
                <span className="form-current-cover">
                  <img src={mediaUrl(editingBook.coverBack)!} alt="" />
                  الغلاف الحالي — يبقى إن لم تختر صورة جديدة
                </span>
              )}
            </label>
            <label className="admin-check">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />
              منشور على الموقع
            </label>
            <div className="admin-form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? "جاري الحفظ…" : editId ? "حفظ التعديلات" : "إضافة الكتاب"}
              </button>
              {editId && (
                <button type="button" className="btn btn-ghost" onClick={resetForm} disabled={saving}>
                  إلغاء
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="admin-table-wrap">
          {loading ? (
            <PageLoader inline label="جاري تحميل الكتب" />
          ) : books.length === 0 ? (
            <div className="state-card glass-card">
              <p>لا توجد كتب بعد. أضف أول كتاب من النموذج أعلاه.</p>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">العنوان</th>
                  <th scope="col">غلاف</th>
                  <th scope="col">الروابط</th>
                  <th scope="col">حالة</th>
                  <th scope="col" aria-label="إجراءات"></th>
                </tr>
              </thead>
              <tbody>
                {books.map((b) => (
                  <tr key={b.id} className={b.id === editId ? "is-editing" : undefined}>
                    <td data-label="الترتيب">{b.sortOrder}</td>
                    <td data-label="العنوان">{b.title}</td>
                    <td data-label="الغلاف">
                      {mediaUrl(b.coverFront) ? (
                        <img className="admin-cover-thumb" src={mediaUrl(b.coverFront)!} alt="" loading="lazy" />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td data-label="الروابط">
                      <BookLinkBadges book={b} />
                    </td>
                    <td data-label="الحالة">
                      <span
                        className={`admin-status ${b.published ? "admin-status--live" : "admin-status--draft"}`}
                      >
                        {b.published ? "منشور" : "مسودة"}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => startEdit(b)}>
                          تعديل
                        </button>
                        <button type="button" className="btn btn-sm admin-delete" onClick={() => onDelete(b)}>
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function BookLinkBadges({ book }: { book: Book }) {
  const links = [
    { kind: "تطبيق", link: bookAppLink(book) },
    { kind: "PDF", link: bookPdfLink(book) },
  ].flatMap(({ kind, link }) => (link ? [{ kind, ...link }] : []));
  if (links.length === 0) return <>—</>;
  return (
    <span className="admin-link-badges">
      {links.map(({ kind, name, Icon }) => (
        <span key={kind} className="admin-link-badge">
          <Icon size={16} aria-hidden="true" />
          {kind}: {name}
        </span>
      ))}
    </span>
  );
}
