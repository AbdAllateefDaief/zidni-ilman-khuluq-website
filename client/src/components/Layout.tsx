import { Outlet, NavLink } from "react-router-dom";
import { useState } from "react";
import { ContactFab } from "./ContactFab";
import {
  SUPERVISOR_PHONE_DISPLAY,
  SUPERVISOR_PHONE_TEL,
  SUPERVISOR_WHATSAPP,
} from "../lib/contact";

export function Layout() {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="header-gold-line" aria-hidden="true" />
        <div className="container header-inner">
          <NavLink to="/" className="brand" onClick={() => setNavOpen(false)}>
            <img src="/logo-series.png" alt="سلسلة زدني علمًا وخلقًا" />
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
            <img src="/logo-series.png" alt="" style={{ height: 48 }} />
            <p style={{ marginTop: "1rem", opacity: 0.85, maxWidth: "40ch" }}>
              سلسلة تربوية متخصصة في المستويات الأولى من العلوم الشرعية والعربية،
              لبناء شخصية الطالب علمًا وخلقًا.
            </p>
          </div>
          <div>
            <p style={{ fontWeight: 800, marginBottom: "0.5rem" }}>روابط</p>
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
        <p style={{ textAlign: "center", marginTop: "2rem", fontSize: "0.85rem", opacity: 0.7 }}>
          © {new Date().getFullYear()} سلسلة زدني علمًا وخلقًا — سائلين المولى الإخلاص والقبول
        </p>
      </footer>
    </>
  );
}
