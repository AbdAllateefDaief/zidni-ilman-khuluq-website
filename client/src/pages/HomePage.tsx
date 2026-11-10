import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchSettings } from "../api/client";
import type { SiteSettings } from "../types";
import { BookCard } from "../components/BookCard";
import { BooksEmpty, BooksError, BooksSkeleton } from "../components/BooksStates";
import { HeroBooksShowcase } from "../components/HeroBooksShowcase";
import { Reveal } from "../components/Reveal";
import { BANNER_HERO, BANNER_HERO_SRCSET, SERIES_TOTAL, SITE_NAME, TAGLINE } from "../lib/brand";
import { formatBookNumber } from "../lib/formatBookNumber";
import { useBooks } from "../lib/useBooks";
import { usePageTitle } from "../lib/usePageTitle";
import {
  IconArch,
  IconOpenBook,
  IconPenNib,
  IconStar8,
} from "../components/Icons";

const VALUES = [
  {
    Icon: IconOpenBook,
    title: "علوم شرعية تأسيسية",
    text: "المستويات الأولى من أهم العلوم لتنشئة الفرد تنشئة صحيحة مدروسة.",
  },
  {
    Icon: IconPenNib,
    title: "اللغة العربية والخط",
    text: "أسس اللغة العربية والقراءة والكتابة بالخط العربي الجميل، بأسلوب يناسب المرحلة التعليمية الأولى.",
  },
  {
    Icon: IconArch,
    title: "خلق وسلوك",
    text: "قيم أخلاقية سلوكية لتطبيقها في حياة الفرد، وينعكس أثرها إيجابًا في المجتمع.",
  },
  {
    Icon: IconStar8,
    title: "تأليف وإتقان",
    text: "لجان متخصِّصةٌ من أهل الخبرة صاغت كل كتاب بدقة وعناية فائقة، بحلَّة قشيبة وإخراج فني عالٍ.",
  },
];

/** يُعرض إن لم يصل نص «عن السلسلة» من الخادم. الفقرات بينها سطر فارغ. */
const DEFAULT_ABOUT = [
  "الحمدُ لله ربِّ العالمين، وأفضلُ الصَّلاة وأتمُّ التَّسليمِ على سيِّدِنا محمَّدٍ حبيبِ ربِّ العالمين وبعد:",
  "",
  "– فهذه السِّلسلةُ التي هي بعنوان:",
  "(سلسلة زِدني علمًا وخُلُقًا)",
  "تتخصَّصُ بالمستويات الأولى من كلِّ علمٍ من العلوم الشرعيَّةِ والعربيَّة، تهدفُ لبناء شخصيَّةِ الطَّالبِ بأسلوبٍ سهلٍ مبسَّطٍ وعلميٍّ متكامِلٍ، تعتمدُ على توضيح الفكرةِ بالألوانِ المناسبةِ والعباراتِ الهادفة والصُّورِ المعبِّرة.",
  "",
  "– وقد قامَتْ لجنةٌ متخصِّصةٌ من أهلِ الخِبرةِ بصياغةِ وتأليفِ كلِّ كتابٍ من كُتُبِ السِّلسلة بدقَّةٍ وإتقانٍ.",
  "",
  "– سائلين المولى سُبحانه الإخلاصَ والقَبولَ، وأن يجزيَ خيرًا كلَّ من ساهم في تأليف كُتُبِ السِّلسلة ونشرِها.",
].join("\n");

export function HomePage() {
  const { books, status, retry } = useBooks();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  usePageTitle();

  useEffect(() => {
    fetchSettings().then(setSettings).catch(console.error);
  }, []);

  const aboutParagraphs = (settings?.aboutText || DEFAULT_ABOUT)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="pattern-bg">
      <section className="hero-banner-section">
        <div className="container">
          <div className="hero-banner-frame enter-grow">
            <img
              className="hero-banner-img"
              src={BANNER_HERO}
              srcSet={BANNER_HERO_SRCSET}
              sizes="(max-width: 1100px) 92vw, 1040px"
              alt={`${SITE_NAME} — ${TAGLINE}`}
              width={1024}
              height={379}
              fetchPriority="high"
            />
          </div>
          <p className="hero-tagline enter-slide">{TAGLINE}</p>
        </div>
      </section>

      <section className="hero">
        <div className="container hero-grid">
          <HeroBooksShowcase books={books} status={status} />
          <div className="hero-grid__copy enter-slide">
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
                <strong>{SERIES_TOTAL}</strong>
                <span>كتابًا في السلسلة</span>
              </div>
              <div className="stat-pill glass-card">
                <strong>{status === "ready" ? books.length : status === "loading" ? "…" : "—"}</strong>
                <span>منشور حاليًا</span>
              </div>
              <div className="stat-pill glass-card">
                <strong>علم + خلق</strong>
                <span>منهج متوازن</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="about">
        <div className="container">
          <Reveal>
            <span className="section-tag">عن السلسلة</span>
            <h2 className="section-title">نبذة عن سلسلة زدني علمًا وخلقًا</h2>
            {aboutParagraphs.map((paragraph, i) => (
              <p key={i} className={i ? "section-lead section-lead-spaced" : "section-lead"}>
                {paragraph.split("\n").map((line, j) => (
                  <Fragment key={j}>
                    {j > 0 && <br />}
                    {line}
                  </Fragment>
                ))}
              </p>
            ))}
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
              اطّلع على الكتب المنشورة. بعض الكتب يتوفّر لها تطبيق على Google Play.
            </p>
          </Reveal>
          {status === "loading" && <BooksSkeleton />}
          {status === "error" && <BooksError onRetry={retry} />}
          {status === "ready" && books.length === 0 && <BooksEmpty />}
          {status === "ready" && books.length > 0 && (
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
          )}
        </div>
      </section>
    </div>
  );
}
