import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchBooks, fetchSettings } from "../api/client";
import type { Book, SiteSettings } from "../types";
import { BookCard } from "../components/BookCard";
import {
  SUPERVISOR_PHONE_DISPLAY,
  SUPERVISOR_PHONE_TEL,
  SUPERVISOR_WHATSAPP,
} from "../lib/contact";
import { BANNER_HERO, LOGO_SQUARE, SITE_NAME, TAGLINE } from "../lib/brand";

const DEFAULT_ABOUT =
  "تتخصَّصُ بالمستويات الأولى من كلِّ علمٍ من العلوم الشرعيَّةِ والعربيَّة، تهدفُ لبناء شخصيَّةِ الطَّالبِ بأسلوبٍ سهلٍ مبسَّطٍ وعلميٍّ متكامِلٍ. وقد قامَتْ لجانٌ مُتخصِّصةٌ من أهلِ الخبرةِ بصياغةِ وتأليفِ كلِّ كتابٍ من كُتُبِ السِّلسلةِ بدقَّةٍ وإتقانٍ، سائلين المولى سُبحانه الإخلاصَ والقَبولَ.";

export function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    fetchBooks().then(setBooks).catch(console.error);
    fetchSettings().then(setSettings).catch(console.error);
  }, []);

  const phone = settings?.supervisorPhone ?? "0968346818";
  const about = settings?.aboutText || DEFAULT_ABOUT;

  return (
    <div className="pattern-bg">
      <section className="hero-banner-section">
        <div className="container">
          <div className="hero-banner-frame">
            <img className="hero-banner-img" src={BANNER_HERO} alt={SITE_NAME} />
          </div>
          <p className="hero-tagline">{TAGLINE}</p>
        </div>
      </section>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-badge">✦ علوم شرعية وعربية — المستوى الأول</div>
            <h1>{SITE_NAME}</h1>
            <p className="section-lead" style={{ maxWidth: "48ch" }}>
              منهج متكامل يبني عقل الطالب ويُهذّب سلوكه، بأسلوب علمي مبسّط
              يصلح للمدارس والمراكز والتعلّم المنزلي.
            </p>
            <blockquote className="hero-quote">
              <p>«رَبِّ زِدْنِي عِلْمًا»</p>
            </blockquote>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              <Link className="btn btn-primary" to="/books">
                استعرض الكتب
              </Link>
              <a className="btn btn-ghost" href="#about">
                عن السلسلة
              </a>
            </div>
            <div className="stats-row">
              <div className="stat-pill">
                <strong>12</strong>
                <span>كتابًا في السلسلة</span>
              </div>
              <div className="stat-pill">
                <strong>{books.length || "…"}</strong>
                <span>منشور حاليًا</span>
              </div>
              <div className="stat-pill">
                <strong>علم + خلق</strong>
                <span>منهج متوازن</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-ornament" aria-hidden="true" />
            <div className="hero-logo-wrap hero-logo-square-wrap">
              <img src={LOGO_SQUARE} alt="شعار السلسلة — كوفي مربّع" />
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="about">
        <div className="container">
          <span className="section-tag">عن السلسلة</span>
          <h2 className="section-title">بناء الشخصية قبل ملء الحقيبة</h2>
          <p className="section-lead">{about}</p>
          <p className="section-lead" style={{ marginTop: "1rem" }}>
            وأن يجزيَ خيرًا كلَّ من ساهم في تأليف كُتُب السِّلسلة ونشرِها.
          </p>
          <div className="values-grid fade-up">
            <article className="value-card">
              <span className="value-icon">📚</span>
              <h3>علوم شرعية</h3>
              <p>المستويات الأولى من كل علم، بمنهج متدرّج يُهيّئ الطالب للتخصّص.</p>
            </article>
            <article className="value-card">
              <span className="value-icon">🖋️</span>
              <h3>لغة عربية</h3>
              <p>أسس اللغة والقراءة والفهم بأسلوب يناسب المرحلة التعليمية الأولى.</p>
            </article>
            <article className="value-card">
              <span className="value-icon">🕌</span>
              <h3>خلق وسلوك</h3>
              <p>قيم عملية تُمارَس في الحياة اليومية، لا تُحفظ فقط في الدفتر.</p>
            </article>
            <article className="value-card">
              <span className="value-icon">✍️</span>
              <h3>إتقان وتأليف</h3>
              <p>لجان متخصصة من أهل الخبرة صاغت كل كتاب بدقة وعناية فائقة.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "var(--cream-dark)" }}>
        <div className="container">
          <span className="section-tag">المكتبة</span>
          <h2 className="section-title">كتب السلسلة</h2>
          <p className="section-lead" style={{ marginBottom: "2.5rem" }}>
            {books.length > 0
              ? "اطّلع على الكتب المنشورة. بعض الكتب يتوفّر لها تطبيق على Google Play."
              : "سيتم عرض الكتب فور نشرها من لوحة الإدارة."}
          </p>
          {books.length > 0 ? (
            <>
              <div className="books-grid">
                {books.slice(0, 6).map((b) => (
                  <BookCard key={b.id} book={b} />
                ))}
              </div>
              {books.length > 6 && (
                <p style={{ textAlign: "center", marginTop: "2rem" }}>
                  <Link className="btn btn-primary" to="/books">
                    عرض كل الكتب
                  </Link>
                </p>
              )}
            </>
          ) : (
            <div className="glass-card" style={{ padding: "2rem", textAlign: "center" }}>
              <p>في انتظار رفع أغلفة الكتب التسعة — أرسلها لنضيفها فورًا.</p>
            </div>
          )}
        </div>
      </section>

      <section className="section" id="contact">
        <div className="container">
          <div className="glass-card" style={{ padding: "2.5rem", display: "grid", gap: "1rem" }}>
            <span className="section-tag">تواصل</span>
            <h2 className="section-title" style={{ margin: 0 }}>
              مشرف السلسلة
            </h2>
            <p className="section-lead">
              للاستفسار عن الكتب، التوزيع، أو التطبيقات المصاحبة:
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              <a className="btn btn-gold" href={SUPERVISOR_PHONE_TEL}>
                📞 {phone || SUPERVISOR_PHONE_DISPLAY}
              </a>
              <a
                className="btn btn-primary"
                href={SUPERVISOR_WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
              >
                واتساب المشرف
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
