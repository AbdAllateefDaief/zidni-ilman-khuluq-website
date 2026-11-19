import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  adminCreateAccount,
  adminDeleteAccount,
  adminFetchAccounts,
  adminUpdateAccount,
  ApiError,
} from "../api/client";
import { AdminToolbar } from "../components/AdminToolbar";
import { PageLoader } from "../components/PageLoader";
import { PasswordField } from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";
import { usePageTitle } from "../lib/usePageTitle";
import type { AdminAccount } from "../types";

const MIN_PASSWORD = 10;
const emptyForm = { username: "", password: "" };

const dateFormat = new Intl.DateTimeFormat("ar-SY", { dateStyle: "medium" });

export function AdminTeamPage() {
  const { token, account, isOwner, accountFailed, logout } = useAuth();
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  usePageTitle("إدارة المشرفين");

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
    return adminFetchAccounts()
      .then(setAccounts)
      .catch((err: unknown) => showError(err, "تعذّر تحميل الحسابات"))
      .finally(() => setLoading(false));
  }, [showError]);

  useEffect(() => {
    if (isOwner) void load();
  }, [isOwner, load]);

  if (!token) return <Navigate to="/admin/login" replace />;
  if (accountFailed) {
    return (
      <div className="admin-layout">
        <div className="admin-panel">
          <div className="state-card glass-card" role="alert">
            <h1 className="state-card__title">تعذّر الاتصال بالخادم</h1>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              إعادة المحاولة
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (!account) return <PageLoader />;
  if (!isOwner) return <Navigate to="/admin" replace />;

  const editing = accounts.find((a) => a.id === editId) ?? null;
  const editingOwner = editing?.role === "owner";

  function resetForm() {
    setEditId(null);
    setForm(emptyForm);
  }

  function startEdit(target: AdminAccount) {
    setEditId(target.id);
    setForm({ username: target.username, password: "" });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setError("");
    setMessage("");
    setSaving(true);
    try {
      if (editing) {
        await adminUpdateAccount(editing.id, {
          username: form.username,
          ...(form.password && { password: form.password }),
        });
        setMessage(
          form.password ? "تم حفظ التعديلات، وانتهت جلسات هذا الحساب" : "تم حفظ التعديلات"
        );
      } else {
        await adminCreateAccount(form.username, form.password);
        setMessage(`تمت إضافة المشرف «${form.username}»`);
      }
      resetForm();
      await load();
    } catch (err) {
      showError(err, "تعذّر حفظ الحساب");
    } finally {
      setSaving(false);
    }
  }

  async function onToggleActive(target: AdminAccount) {
    if (target.active && !confirm(`إيقاف حساب «${target.username}»؟ لن يتمكن من الدخول حتى تعيد تفعيله.`)) {
      return;
    }
    setError("");
    setMessage("");
    try {
      await adminUpdateAccount(target.id, { active: !target.active });
      setMessage(target.active ? "تم إيقاف الحساب" : "تم تفعيل الحساب");
      await load();
    } catch (err) {
      showError(err, "تعذّر تحديث الحساب");
    }
  }

  async function onDelete(target: AdminAccount) {
    if (!confirm(`حذف حساب «${target.username}» نهائيًا؟`)) return;
    setError("");
    setMessage("");
    try {
      await adminDeleteAccount(target.id);
      if (editId === target.id) resetForm();
      setMessage("تم حذف الحساب");
      await load();
    } catch (err) {
      showError(err, "تعذّر حذف الحساب");
    }
  }

  return (
    <div className="admin-layout">
      <div className="admin-panel">
        <AdminToolbar title="إدارة المشرفين" subtitle={`عدد الحسابات: ${accounts.length}`} />

        <div className="glass-card admin-card admin-card--narrow">
          <h2>{editing ? `تعديل: ${editing.username}` : "مشرف جديد"}</h2>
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
          <form className="form-grid" onSubmit={onSubmit} autoComplete="off">
            <label>
              اسم المستخدم
              <input
                className="input-ltr"
                dir="ltr"
                autoCapitalize="none"
                spellCheck={false}
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                autoComplete="off"
                required
                minLength={3}
                maxLength={32}
              />
            </label>
            {editingOwner ? (
              <p className="form-note">
                كلمة مرورك تتغيّر من صفحة <Link to="/admin/account">حسابي</Link>.
              </p>
            ) : (
              <PasswordField
                key={editId ?? "new"}
                label={editing ? "كلمة مرور جديدة (اتركها فارغة للإبقاء على الحالية)" : "كلمة المرور (10 أحرف على الأقل)"}
                value={form.password}
                onChange={(password) => setForm({ ...form, password })}
                autoComplete="new-password"
                required={!editing}
                minLength={MIN_PASSWORD}
              />
            )}
            <div className="admin-form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? "جاري الحفظ…" : editing ? "حفظ التعديلات" : "إضافة المشرف"}
              </button>
              {editing && (
                <button type="button" className="btn btn-ghost" onClick={resetForm} disabled={saving}>
                  إلغاء
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="admin-table-wrap">
          {loading ? (
            <PageLoader inline label="جاري تحميل الحسابات" />
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">اسم المستخدم</th>
                  <th scope="col">الدور</th>
                  <th scope="col">الحالة</th>
                  <th scope="col">تاريخ الإضافة</th>
                  <th scope="col" aria-label="إجراءات"></th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((a) => {
                  const owner = a.role === "owner";
                  return (
                    <tr key={a.id} className={a.id === editId ? "is-editing" : undefined}>
                      <td data-label="اسم المستخدم" dir="auto">
                        {a.username}
                        {a.id === account.id && " (أنت)"}
                      </td>
                      <td data-label="الدور">{owner ? "مدير المشرفين" : "مشرف"}</td>
                      <td data-label="الحالة">
                        <span className={`admin-status ${a.active ? "admin-status--live" : "admin-status--draft"}`}>
                          {a.active ? "فعّال" : "موقوف"}
                        </span>
                      </td>
                      <td data-label="تاريخ الإضافة">{dateFormat.format(new Date(a.createdAt))}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => startEdit(a)}>
                            تعديل
                          </button>
                          {!owner && (
                            <>
                              <button type="button" className="btn btn-ghost btn-sm" onClick={() => onToggleActive(a)}>
                                {a.active ? "إيقاف" : "تفعيل"}
                              </button>
                              <button type="button" className="btn btn-sm admin-delete" onClick={() => onDelete(a)}>
                                حذف
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
