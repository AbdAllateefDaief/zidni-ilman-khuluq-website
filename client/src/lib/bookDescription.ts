export type ParsedDescription = {
  /** آية افتتاحية بين علامتي تنصيص (دون العلامتين). */
  verse: string | null;
  /** أسطر تلي الآية مباشرة، مثل «محمد رسول الله ﷺ». */
  verseCaption: string[];
  /** عنوان تمهيدي مثل «هذا الكتاب:». */
  heading: string | null;
  paragraphs: string[];
};

const VERSE_OPEN = /^["«“]/;
const HEADING = /^ل?هذا الكتاب\s*[:.،]*\s*$/;

export function parseDescription(text: string): ParsedDescription {
  const lines = text.replace(/\r\n?/g, "\n").split("\n").map((l) => l.trim());
  let i = 0;
  const skipBlank = () => {
    while (i < lines.length && !lines[i]) i++;
  };

  skipBlank();
  let verse: string | null = null;
  const verseCaption: string[] = [];
  if (i < lines.length && VERSE_OPEN.test(lines[i])) {
    verse = lines[i].replace(/^["«“]\s*/, "").replace(/\s*["»”]$/, "");
    i++;
    while (i < lines.length && lines[i]) verseCaption.push(lines[i++]);
    skipBlank();
  }

  let heading: string | null = null;
  if (i < lines.length && HEADING.test(lines[i])) {
    heading = lines[i++];
  }

  const paragraphs = lines.slice(i).filter(Boolean);
  return { verse, verseCaption, heading, paragraphs };
}

/** نص مختصر للبطاقات: يتجاوز الآية الافتتاحية وعنوان «هذا الكتاب:». */
export function descriptionExcerpt(text: string): string {
  const { paragraphs } = parseDescription(text);
  return paragraphs.join(" ") || text;
}

export type DescriptionPart = { type: "text"; value: string } | { type: "email"; value: string };

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;

export function splitEmails(text: string): DescriptionPart[] {
  const parts: DescriptionPart[] = [];
  let last = 0;
  for (const m of text.matchAll(EMAIL)) {
    const start = m.index ?? 0;
    if (start > last) parts.push({ type: "text", value: text.slice(last, start) });
    parts.push({ type: "email", value: m[0] });
    last = start + m[0].length;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });
  return parts;
}
