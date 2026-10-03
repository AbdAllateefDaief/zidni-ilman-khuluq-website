import {
  SUPERVISOR_PHONE_DISPLAY,
  SUPERVISOR_PHONE_TEL,
  SUPERVISOR_WHATSAPP,
} from "../lib/contact";

export function ContactFab() {
  return (
    <div className="contact-fab" aria-label="تواصل سريع">
      <a
        className="fab-btn fab-wa"
        href={SUPERVISOR_WHATSAPP}
        target="_blank"
        rel="noopener noreferrer"
        title="واتساب"
      >
        واتساب
      </a>
      <a className="fab-btn fab-call" href={SUPERVISOR_PHONE_TEL} title="اتصال">
        {SUPERVISOR_PHONE_DISPLAY}
      </a>
    </div>
  );
}
