import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { PasswordField } from "../components/PasswordField";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../context/AuthContext";
import { LOGO_SMALL } from "../lib/brand";
import { usePageTitle } from "../lib/usePageTitle";

export function AdminLoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  usePageTitle("دخول الإدارة");

  if (token) return <Navigate to="/admin" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل الدخول");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-layout pattern-bg">
      <div className="admin-panel admin-login-wrap">
        <div className="glass-card admin-card admin-login-card">
          <div className="admin-login-card__top">
            <div className="admin-login-card__brand">
              <img className="admin-login-card__logo" src={LOGO_SMALL} alt="" width={56} height={56} />
              <div>
                <h1>لوحة الإدارة</h1>
              </div>
            </div>
            <ThemeToggle />
          </div>
          <p className="admin-login-card__sub">إدارة الكتب، الأغلفة، وروابط التطبيق</p>
          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}
          <form className="form-grid" onSubmit={onSubmit}>
            <label>
              اسم المستخدم
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-ltr"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                dir="ltr"
                required
              />
            </label>
            <PasswordField
              label="كلمة المرور"
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
              required
              minLength={6}
            />
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "جاري الدخول…" : "دخول"}
            </button>
          </form>
          <Link className="admin-login-card__back" to="/">
            العودة إلى الموقع
          </Link>
        </div>
      </div>
    </div>
  );
}
