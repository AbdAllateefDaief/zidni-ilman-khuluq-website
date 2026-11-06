import { useEffect, useState } from "react";
import { SUPERVISOR_PHONE_TEL, SUPERVISOR_WHATSAPP } from "../lib/contact";
import { IconPhone, IconWhatsappBrand } from "./Icons";

export function ContactFab() {
  const [footerInView, setFooterInView] = useState(false);

  // أزرار الفوتر تؤدي الغرض نفسه، فلا نغطيها بالأزرار العائمة
  useEffect(() => {
    const target = document.getElementById("contact");
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`contact-fab${footerInView ? " contact-fab--hidden" : ""}`}
      role="group"
      aria-label="تواصل سريع"
      inert={footerInView}
    >
      <a
        className="fab-btn fab-wa"
        href={SUPERVISOR_WHATSAPP}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="مراسلة المشرف عبر واتساب"
      >
        <IconWhatsappBrand size={20} />
        <span className="fab-label">واتساب</span>
      </a>
      <a
        className="fab-btn fab-call"
        href={SUPERVISOR_PHONE_TEL}
        aria-label="اتصل بمشرف السلسلة"
      >
        <IconPhone size={19} />
        <span className="fab-label">اتصل معنا</span>
      </a>
    </div>
  );
}
