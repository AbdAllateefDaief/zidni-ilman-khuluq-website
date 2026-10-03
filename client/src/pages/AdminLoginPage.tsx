import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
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
      <div className="admin-panel">
        <div className="glass-card" style={{ maxWidth: 420, margin: "3rem auto", padding: "2rem" }}>
          <img src="/logo-square.jpg" alt="" style={{ height: 56, borderRadius: 8, marginBottom: "1rem" }} />
          <h1 style={{ fontFamily: "var(--font-serif)", color: "var(--maroon-deep)", marginTop: 0 }}>
            لوحة الإدارة
          </h1>
          <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
            إدارة الكتب، الأغلفة، وروابط Google Play
          </p>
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
