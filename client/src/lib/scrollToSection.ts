const HEADER_OFFSET_PX = 92;

/** انتقال سلس إلى قسم داخل الصفحة مع تعويض ارتفاع الرأس الثابت */
export function scrollToSection(id: string, behavior: ScrollBehavior = "smooth") {
  const el = document.getElementById(id);
  if (!el) return false;
  const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET_PX;
  window.scrollTo({ top: Math.max(0, top), behavior });
  return true;
}
