import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../context/AuthContext";

export function AdminLoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
              <img className="admin-login-card__logo" src="/logo-square.jpg" alt="" />
              <div>
                <h1>لوحة الإدارة</h1>
              </div>
            </div>
            <ThemeToggle />
          </div>
          <p className="admin-login-card__sub">إدارة الكتب، الأغلفة، وروابط التطبيق</p>
          {error && <div className="error-banner">{error}</div>}
          <form className="form-grid" onSubmit={onSubmit}>
            <label>
              اسم المستخدم
              <input value={username} onChange={(e) => setUsername(e.target.value)} required />
            </label>
            <label>
              كلمة المرور
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </label>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "جاري الدخول…" : "دخول"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
