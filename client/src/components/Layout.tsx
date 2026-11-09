import { Outlet, NavLink, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { Suspense, useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { scrollToSection } from "../lib/scrollToSection";
import { ContactFab } from "./ContactFab";
import { PageLoader } from "./PageLoader";
import { ThemeToggle } from "./ThemeToggle";
import { FooterDateTime } from "./FooterDateTime";
import {
  IconFacebookBrand,
  IconGlobe,
  IconPhone,
  IconTelegramBrand,
  IconWhatsappBrand,
} from "./Icons";
import { SUPERVISOR_PHONE_TEL, SUPERVISOR_WHATSAPP } from "../lib/contact";
import { LOGO_SMALL, LOGO_TITLE, SITE_NAME, SITE_URL, TAGLINE } from "../lib/brand";
import { SERIES_FACEBOOK, SERIES_TELEGRAM } from "../lib/social";

const NAV = [
  { id: "home", label: "الرئيسية" },
  { id: "about", label: "حول السلسلة" },
  { id: "books", label: "الكتب" },
  { id: "contact", label: "تواصل" },
] as const;

type SectionId = (typeof NAV)[number]["id"];

const CURRENT_YEAR = new Date().getFullYear();

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function navHref(id: SectionId, onHome: boolean) {
  if (id === "home") return "/";
  if (id === "books" && !onHome) return "/books";
  return `/#${id}`;
}

export function Layout() {
  const [navOpen, setNavOpen] = useState(false);
  const [active, setActive] = useState<SectionId>("home");
  const { hash, pathname } = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const scrollLock = useRef(false);
  const onHome = pathname === "/";

  useEffect(() => {
    // عند الرجوع للخلف يستعيد المتصفح موضع التمرير بنفسه
    if (navigationType !== "POP" && !hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, navigationType]);

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen]);

  const lockScrollSpy = useCallback((ms = 700) => {
    scrollLock.current = true;
    window.setTimeout(() => {
      scrollLock.current = false;
    }, ms);
  }, []);

  const goToSection = useCallback(
    (sectionId: SectionId, e?: MouseEvent) => {
      e?.preventDefault();
      setNavOpen(false);
      setActive(sectionId);
      lockScrollSpy();
      const behavior = prefersReducedMotion() ? "auto" : "smooth";

      if (sectionId === "home") {
        if (!onHome) navigate("/");
        else window.scrollTo({ top: 0, behavior });
        return;
      }

      if (!onHome && sectionId === "books") {
        navigate("/books");
        return;
      }
      if (!onHome && sectionId === "about") {
        navigate("/#about");
        return;
      }

      scrollToSection(sectionId, behavior);
    },
    [lockScrollSpy, navigate, onHome]
  );

  useEffect(() => {
    if (!hash || pathname !== "/") return;
    const id = decodeURIComponent(hash.slice(1));
    if (id !== "about" && id !== "books" && id !== "contact") return;
    const behavior = prefersReducedMotion() ? "auto" : "smooth";
    let tries = 0;
    let timer = 0;
    // الصفحة تُحمَّل عند الطلب، فقد لا يكون القسم موجودًا بعد
    const attempt = () => {
      if (scrollToSection(id, behavior)) {
        setActive(id);
        lockScrollSpy(700);
        return;
      }
      tries += 1;
      if (tries < 30) timer = window.setTimeout(attempt, 100);
    };
    timer = window.setTimeout(attempt, 80);
    return () => window.clearTimeout(timer);
  }, [hash, pathname, lockScrollSpy]);

  useEffect(() => {
    if (pathname !== "/") return;
    let frame = 0;
    const update = () => {
      if (scrollLock.current) return;
      const marker = window.scrollY + 120;
      let next: SectionId = "home";
      for (const id of ["about", "books", "contact"] as const) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) next = id;
      }
      setActive(next);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const late = window.setTimeout(onScroll, 400);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      window.clearTimeout(late);
    };
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        تخطَّ إلى المحتوى
      </a>
      <header className="site-header">
        <div className="header-gold-line" aria-hidden="true" />
        <div className="container header-inner">
          <NavLink to="/" className="brand" onClick={() => setNavOpen(false)}>
            <img className="brand-logo-square" src={LOGO_SMALL} alt="" width={52} height={52} />
            <img className="brand-wordmark" src={LOGO_TITLE} alt={SITE_NAME} width={300} height={54} />
          </NavLink>
          <nav className="site-nav" aria-label="القائمة الرئيسية">
            <ul id="site-nav-links" className={`nav-links ${navOpen ? "open" : ""}`}>
              {NAV.map((item) => {
                const isActive = onHome
                  ? active === item.id
                  : item.id === "books" && pathname.startsWith("/books");
                return (
                  <li key={item.id}>
                    <a
                      href={navHref(item.id, onHome)}
                      className={isActive ? "is-active" : undefined}
                      aria-current={isActive ? "true" : undefined}
                      onClick={(e) => goToSection(item.id, e)}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            <button
              type="button"
              className={`nav-toggle ${navOpen ? "is-open" : ""}`}
              aria-label={navOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={navOpen}
              aria-controls="site-nav-links"
              onClick={() => setNavOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <ContactFab />
      <footer className="site-footer">
        <div className="container">
          <section className="footer-cta" id="contact" aria-labelledby="footer-cta-title">
            <div className="footer-cta__text">
              <h2 id="footer-cta-title" className="footer-cta__title">
                لطلب أجزاء السلسلة أو إبداء الملاحظات، تواصلوا معنا
              </h2>
              <p className="footer-cta__sub">يسعد مشرف السلسلة باستقبال طلباتكم وملاحظاتكم.</p>
            </div>
            <div className="footer-cta__actions">
              <a
                className="footer-btn footer-btn--wa"
                href={SUPERVISOR_WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconWhatsappBrand size={22} />
                <span>مراسلة عبر واتساب</span>
              </a>
              <a
                className="footer-btn footer-btn--call"
                href={SUPERVISOR_PHONE_TEL}
              >
                <IconPhone size={19} />
                <span>اتصل معنا</span>
              </a>
            </div>
          </section>

          <div className="footer-grid">
            <div className="footer-brand">
              <img className="footer-logo" src={LOGO_SMALL} alt="" width={52} height={52} loading="lazy" />
              <div>
                <p className="footer-brand__name">{SITE_NAME}</p>
                <p className="footer-tagline">{TAGLINE}</p>
              </div>
            </div>
            <nav className="footer-links" aria-label="روابط سريعة">
              <ul>
                <li>
                  <NavLink to="/" end>
                    الرئيسية
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/books">مكتبة الكتب</NavLink>
                </li>
                <li>
                  <a href="/#about" onClick={(e) => goToSection("about", e)}>
                    حول السلسلة
                  </a>
                </li>
                <li>
                  <a className="footer-site-url" href={SITE_URL} target="_blank" rel="noopener noreferrer">
                    www.zidnyscience.com
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="footer-social" role="group" aria-label="قنوات السلسلة">
            <p className="footer-social__label">تابعونا</p>
            <div className="footer-social__links">
              <a
                className="footer-social__btn footer-social__btn--tg"
                href={SERIES_TELEGRAM}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تلغرام السلسلة"
              >
                <IconTelegramBrand size={22} />
              </a>
              <a
                className="footer-social__btn footer-social__btn--fb"
                href={SERIES_FACEBOOK}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="صفحة فيسبوك السلسلة"
              >
                <IconFacebookBrand size={22} />
              </a>
              <a
                className="footer-social__btn footer-social__btn--wa"
                href={SUPERVISOR_WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="واتساب مشرف السلسلة"
              >
                <IconWhatsappBrand size={22} />
              </a>
              <a
                className="footer-social__btn footer-social__btn--web"
                href={SITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="الموقع الرسمي للسلسلة"
              >
                <IconGlobe size={22} />
              </a>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="footer-copy">
              <p>
                © {CURRENT_YEAR} {SITE_NAME} — سائلين المولى الإخلاص والقبول
              </p>
              <p className="footer-rights">حقوق الطبع والنشر محفوظة لمشرف السلسلة</p>
            </div>
            <FooterDateTime />
          </div>
        </div>
      </footer>
    </>
  );
}
