import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  adminDeleteBook,
  adminFetchBooks,
  adminSaveBook,
  mediaUrl,
} from "../api/client";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../context/AuthContext";
import type { Book } from "../types";

const emptyForm = {
  title: "",
  description: "",
  sortOrder: "1",
  googlePlayUrl: "",
  published: true,
};

export function AdminDashboardPage() {
  const { token, logout } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [coverFront, setCoverFront] = useState<File | null>(null);
  const [coverBack, setCoverBack] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    adminFetchBooks().then(setBooks).catch(console.error);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (!token) return <Navigate to="/admin/login" replace />;

  const publishedCount = books.filter((b) => b.published).length;
  const draftCount = books.length - publishedCount;
  const playCount = books.filter((b) => b.googlePlayUrl).length;

  function startEdit(book: Book) {
    setEditId(book.id);
    setForm({
      title: book.title,
      description: book.description,
      sortOrder: String(book.sortOrder),
      googlePlayUrl: book.googlePlayUrl ?? "",
      published: book.published,
    });
    setCoverFront(null);
    setCoverBack(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditId(null);
    setForm(emptyForm);
    setCoverFront(null);
    setCoverBack(null);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const data = new FormData();
    data.append("title", form.title);
    data.append("description", form.description);
    data.append("sortOrder", form.sortOrder);
    data.append("published", String(form.published));
    if (form.googlePlayUrl) data.append("googlePlayUrl", form.googlePlayUrl);
    if (coverFront) data.append("coverFront", coverFront);
    if (coverBack) data.append("coverBack", coverBack);

    try {
      await adminSaveBook(data, editId ?? undefined);
      setMessage(editId ? "تم تحديث الكتاب" : "تمت إضافة الكتاب");
      resetForm();
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطأ");
    }
  }

  async function onDelete(id: number) {
    if (!confirm("حذف هذا الكتاب؟")) return;
    try {
      await adminDeleteBook(id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر الحذف");
    }
  }

  return (
    <div className="admin-layout">
      <div className="admin-panel">
        <div className="admin-toolbar">
          <div>
            <h1>إدارة الكتب</h1>
            <p>{books.length} / 12 كتاب — أضف الباقي مع الأغلفة والوصف</p>
          </div>
          <div className="admin-toolbar__actions">
            <ThemeToggle />
            <Link className="btn btn-ghost btn-sm" to="/">
              الموقع
            </Link>
            <button type="button" className="btn btn-primary btn-sm" onClick={logout}>
              خروج
            </button>
          </div>
        </div>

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
            <span className="admin-stat__value">{playCount}</span>
            <span className="admin-stat__label">رابط التطبيق</span>
          </div>
        </div>

        <div className="glass-card admin-card admin-card--form">
          <h2>{editId ? "تعديل كتاب" : "كتاب جديد"}</h2>
          {message && <div className="success-banner">{message}</div>}
          {error && <div className="error-banner">{error}</div>}
          <form className="form-grid" onSubmit={onSubmit}>
            <label>
              عنوان الكتاب
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </label>
            <label>
              الترتيب (1–12)
              <input
                type="number"
                min={1}
                max={12}
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                required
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
            <label>
              رابط التطبيق (اختياري)
              <input
                type="url"
                placeholder="https://play.google.com/store/apps/..."
                value={form.googlePlayUrl}
                onChange={(e) => setForm({ ...form, googlePlayUrl: e.target.value })}
              />
            </label>
            <label>
              غلاف — واجهة
              <input type="file" accept="image/*" onChange={(e) => setCoverFront(e.target.files?.[0] ?? null)} />
            </label>
            <label>
              غلاف — ظهر
              <input type="file" accept="image/*" onChange={(e) => setCoverBack(e.target.files?.[0] ?? null)} />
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
              <button className="btn btn-primary" type="submit">
                {editId ? "حفظ التعديلات" : "إضافة الكتاب"}
              </button>
              {editId && (
                <button type="button" className="btn btn-ghost" onClick={resetForm}>
                  إلغاء
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>العنوان</th>
                <th>غلاف</th>
                <th>رابط التطبيق</th>
                <th>حالة</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id}>
                  <td data-label="الترتيب">{b.sortOrder}</td>
                  <td data-label="العنوان">{b.title}</td>
                  <td data-label="الغلاف">
                    {mediaUrl(b.coverFront) ? (
                      <img className="admin-cover-thumb" src={mediaUrl(b.coverFront)!} alt="" />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td data-label="رابط التطبيق">{b.googlePlayUrl ? "متوفر" : "—"}</td>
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
                      <button type="button" className="btn btn-sm admin-delete" onClick={() => onDelete(b.id)}>
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
