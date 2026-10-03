import { useEffect, useState } from "react";

const TZ = "Asia/Damascus";

function formatParts(date: Date) {
  const hijri = new Intl.DateTimeFormat("ar-SY-u-ca-islamic", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TZ,
  }).format(date);

  const gregorian = new Intl.DateTimeFormat("ar-SY", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TZ,
  }).format(date);

  const time = new Intl.DateTimeFormat("ar-SY", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: TZ,
  }).format(date);

  return { hijri, gregorian, time };
}

export function FooterDateTime() {
  const [now, setNow] = useState(() => formatParts(new Date()));

  useEffect(() => {
    const tick = () => setNow(formatParts(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="footer-datetime">
      <span className="footer-datetime__item">
        <span className="footer-datetime__label">حلب</span> <strong>{now.time}</strong>
      </span>
      <span className="footer-datetime__item">{now.gregorian}</span>
      <span className="footer-datetime__item footer-datetime__hijri">{now.hijri}</span>
    </div>
  );
}
