import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ThemeToggle } from "./ThemeToggle";

export function AdminToolbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { isOwner, logout } = useAuth();

  return (
    <div className="admin-toolbar">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="admin-toolbar__actions">
        <ThemeToggle />
        <nav className="admin-nav" aria-label="أقسام لوحة الإدارة">
          <NavLink className="btn btn-ghost btn-sm" to="/admin" end>
            الكتب
          </NavLink>
          {isOwner && (
            <NavLink className="btn btn-ghost btn-sm" to="/admin/team">
              المشرفون
            </NavLink>
          )}
          <NavLink className="btn btn-ghost btn-sm" to="/admin/account">
            حسابي
          </NavLink>
          <Link className="btn btn-ghost btn-sm" to="/">
            الموقع
          </Link>
        </nav>
        <button type="button" className="btn btn-primary btn-sm" onClick={logout}>
          خروج
        </button>
      </div>
    </div>
  );
}
