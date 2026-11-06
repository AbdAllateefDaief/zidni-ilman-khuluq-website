import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { adminChangePassword, ApiError } from "../api/client";
import { AdminToolbar } from "../components/AdminToolbar";
import { PasswordField } from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";
import { usePageTitle } from "../lib/usePageTitle";

const MIN_PASSWORD = 10;

export function AdminAccountPage() {
  const { token, account, isOwner, logout, replaceToken } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  usePageTitle("حسابي");

  if (!token) return <Navigate to="/admin/login" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (newPassword !== repeatPassword) {
      setError("كلمتا المرور الجديدتان غير متطابقتين");
      return;
    }
    setSaving(true);
    try {
      const result = await adminChangePassword(currentPassword, newPassword);
      replaceToken(result.token);
      setCurrentPassword("");
      setNewPassword("");
      setRepeatPassword("");
      setMessage("تم تغيير كلمة المرور، وانتهت جلساتك على الأجهزة الأخرى");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        return;
      }
      setError(err instanceof Error ? err.message : "تعذّر تغيير كلمة المرور");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-layout">
      <div className="admin-panel">
        <AdminToolbar
          title="حسابي"
          subtitle={account ? `${account.username} — ${isOwner ? "مدير المشرفين" : "مشرف"}` : undefined}
        />
        <div className="glass-card admin-card admin-card--narrow">
          <h2>تغيير كلمة المرور</h2>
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
            <PasswordField
              label="كلمة المرور الحالية"
              value={currentPassword}
              onChange={setCurrentPassword}
              autoComplete="current-password"
              required
            />
            <PasswordField
              label="كلمة المرور الجديدة (10 أحرف على الأقل)"
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD}
            />
            <PasswordField
              label="تأكيد كلمة المرور الجديدة"
              value={repeatPassword}
              onChange={setRepeatPassword}
              autoComplete="new-password"
              required
              minLength={MIN_PASSWORD}
            />
            <div className="admin-form-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? "جاري الحفظ…" : "تغيير كلمة المرور"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
