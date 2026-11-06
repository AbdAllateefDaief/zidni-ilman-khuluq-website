import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { fetchBooks, fetchSettings } from "../api/client";
import type { Book, SiteSettings } from "../types";
import { BookCard } from "../components/BookCard";
import { HeroBooksShowcase } from "../components/HeroBooksShowcase";
import { Reveal } from "../components/Reveal";
import { BANNER_HERO, SITE_NAME, TAGLINE } from "../lib/brand";
import { formatBookNumber } from "../lib/formatBookNumber";
import {
  IconArch,
  IconOpenBook,
  IconPenNib,
  IconStar8,
} from "../components/Icons";

const VALUES = [
  {
    Icon: IconOpenBook,
    title: "علوم شرعية",
    text: "المستويات الأولى من كل علم، بمنهج متدرّج يُهيّئ الطالب للتخصّص.",
  },
  {
    Icon: IconPenNib,
    title: "لغة عربية",
    text: "أسس اللغة والقراءة والفهم بأسلوب يناسب المرحلة التعليمية الأولى.",
  },
  {
    Icon: IconArch,
    title: "خلق وسلوك",
    text: "قيم عملية تُمارَس في الحياة اليومية، لا تُحفظ فقط في الدفتر.",
  },
  {
    Icon: IconStar8,
    title: "إتقان وتأليف",
    text: "لجان متخصصة من أهل الخبرة صاغت كل كتاب بدقة وعناية فائقة.",
  },
];

const DEFAULT_ABOUT =
  "تتخصَّصُ بالمستويات الأولى من كلِّ علمٍ من العلوم الشرعيَّةِ والعربيَّة، تهدفُ لبناء شخصيَّةِ الطَّالبِ بأسلوبٍ سهلٍ مبسَّطٍ وعلميٍّ متكامِلٍ. وقد قامَتْ لجانٌ مُتخصِّصةٌ من أهلِ الخبرةِ بصياغةِ وتأليفِ كلِّ كتابٍ من كُتُبِ السِّلسلةِ بدقَّةٍ وإتقانٍ، سائلين المولى سُبحانه الإخلاصَ والقَبولَ.";

export function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    fetchBooks().then(setBooks).catch(console.error);
    fetchSettings().then(setSettings).catch(console.error);
  }, []);

  const about = settings?.aboutText || DEFAULT_ABOUT;

  const heroText = {
    initial: reduceMotion ? false : { opacity: 0, x: 24 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
  };

  return (
    <div className="pattern-bg">
      <section className="hero-banner-section">
        <div className="container">
          <motion.div
            className="hero-banner-frame"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <img className="hero-banner-img" src={BANNER_HERO} alt={SITE_NAME} />
          </motion.div>
          <motion.p
            className="hero-tagline"
            {...heroText}
          >
            {TAGLINE}
          </motion.p>
        </div>
      </section>

      <section className="hero">
        <div className="container hero-grid">
          <HeroBooksShowcase books={books} />
          <motion.div className="hero-grid__copy" {...heroText}>
            <div className="hero-badge">
              <IconStar8 size={16} />
              علوم شرعية وعربية — المستوى الأول
            </div>
            <h1>{SITE_NAME}</h1>
            <p className="section-lead hero-lead">
              منهج متكامل يبني عقل الطالب ويُهذّب سلوكه، بأسلوب علمي مبسّط
              يصلح للمدارس والمراكز والتعلّم المنزلي.
            </p>
            <blockquote className="hero-quote">
              <p>«رَبِّ زِدْنِي عِلْمًا»</p>
            </blockquote>
            <div className="hero-actions-row">
              <Link className="btn btn-primary" to="/books">
                استعرض الكتب
              </Link>
              <a className="btn btn-ghost" href="#about">
                عن السلسلة
              </a>
            </div>
            <div className="stats-row">
              <div className="stat-pill glass-card">
                <strong>12</strong>
                <span>كتابًا في السلسلة</span>
              </div>
              <div className="stat-pill glass-card">
                <strong>{books.length || "…"}</strong>
                <span>منشور حاليًا</span>
              </div>
              <div className="stat-pill glass-card">
                <strong>علم + خلق</strong>
                <span>منهج متوازن</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section" id="about">
        <div className="container">
          <Reveal>
            <span className="section-tag">عن السلسلة</span>
            <h2 className="section-title">بناء الشخصية قبل ملء الحقيبة</h2>
            <p className="section-lead">{about}</p>
            <p className="section-lead section-lead-spaced">
              وأن يجزيَ خيرًا كلَّ من ساهم في تأليف كُتُب السِّلسلة ونشرِها.
            </p>
          </Reveal>
          <div className="values-grid">
            {VALUES.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.08}>
                <article className="value-card glass-card">
                  <span className="value-index" aria-hidden="true">
                    {formatBookNumber(i + 1)}
                  </span>
                  <span className="value-icon">
                    <Icon size={26} />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-muted" id="books">
        <div className="container">
          <Reveal>
            <span className="section-tag">المكتبة</span>
            <h2 className="section-title">كتب السلسلة</h2>
            <p className="section-lead section-lead-bottom">
              {books.length > 0
                ? "اطّلع على الكتب المنشورة. بعض الكتب يتوفّر لها تطبيق على Google Play."
                : "سيتم عرض الكتب فور نشرها من لوحة الإدارة."}
            </p>
          </Reveal>
          {books.length > 0 ? (
            <>
              <div className="books-grid">
                {books.slice(0, 6).map((b, i) => (
                  <BookCard key={b.id} book={b} index={i} />
                ))}
              </div>
              {books.length > 6 && (
                <Reveal className="center-actions">
                  <Link className="btn btn-primary" to="/books">
                    عرض كل الكتب
                  </Link>
                </Reveal>
              )}
            </>
          ) : (
            <div className="glass-card empty-state">
              <p>لا توجد كتب منشورة حاليًا. تأكد من تشغيل الخادم (API).</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
