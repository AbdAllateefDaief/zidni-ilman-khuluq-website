export function slugifyArabic(title: string): string {
  const base = title
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .slice(0, 80);
  const suffix = Date.now().toString(36).slice(-4);
  return base ? `${base}-${suffix}` : `book-${suffix}`;
}
