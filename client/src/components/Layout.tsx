import { Outlet, NavLink } from "react-router-dom";
import { useState } from "react";
import { ContactFab } from "./ContactFab";
import {
  SUPERVISOR_PHONE_DISPLAY,
  SUPERVISOR_PHONE_TEL,
  SUPERVISOR_WHATSAPP,
} from "../lib/contact";
import { LOGO_SQUARE, SITE_NAME, SITE_URL, TAGLINE } from "../lib/brand";

export function Layout() {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="header-gold-line" aria-hidden="true" />
        <div className="container header-inner">
          <NavLink to="/" className="brand" onClick={() => setNavOpen(false)}>
            <img className="brand-logo-square" src={LOGO_SQUARE} alt="" />
            <span className="brand-name">{SITE_NAME}</span>
          </NavLink>
          <button
            type="button"
            className="nav-toggle"
            aria-label="القائمة"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((v) => !v)}
          >
            ☰
          </button>
          <ul className={`nav-links ${navOpen ? "open" : ""}`}>
            <li>
              <NavLink to="/" end onClick={() => setNavOpen(false)}>
                الرئيسية
              </NavLink>
            </li>
            <li>
              <NavLink to="/books" onClick={() => setNavOpen(false)}>
                الكتب
              </NavLink>
            </li>
            <li>
              <a href="/#about" onClick={() => setNavOpen(false)}>
                عن السلسلة
              </a>
            </li>
            <li>
              <a href="/#contact" onClick={() => setNavOpen(false)}>
                تواصل
              </a>
            </li>
          </ul>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <ContactFab />
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <img
              src={LOGO_SQUARE}
              alt=""
              style={{ height: 72, width: 72, borderRadius: 10, objectFit: "cover" }}
            />
            <p style={{ marginTop: "1rem", opacity: 0.9, maxWidth: "42ch" }}>{TAGLINE}</p>
            <p style={{ marginTop: "0.75rem" }}>
              <a className="footer-site-url" href={SITE_URL} target="_blank" rel="noopener noreferrer">
                www.zidnyscience.com
              </a>
            </p>
          </div>
          <div>
            <p style={{ fontWeight: 800, marginBottom: "0.5rem", color: "#d9c79d" }}>
              روابط
            </p>
            <p>
              <NavLink to="/books">مكتبة الكتب</NavLink>
            </p>
            <p>
              <a href={SUPERVISOR_PHONE_TEL}>مشرف السلسلة: {SUPERVISOR_PHONE_DISPLAY}</a>
            </p>
            <p>
              <a href={SUPERVISOR_WHATSAPP} target="_blank" rel="noopener noreferrer">
                مراسلة واتساب
              </a>
            </p>
          </div>
        </div>
        <p style={{ textAlign: "center", marginTop: "2rem", fontSize: "0.85rem", opacity: 0.75 }}>
          © {new Date().getFullYear()} {SITE_NAME} — سائلين المولى الإخلاص والقبول
        </p>
      </footer>
    </>
  );
}
