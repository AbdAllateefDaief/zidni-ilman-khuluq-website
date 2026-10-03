import { parseDescription, splitEmails } from "../lib/bookDescription";

function RichText({ text }: { text: string }) {
  return (
    <>
      {splitEmails(text).map((part, i) =>
        part.type === "email" ? (
          <a key={i} href={`mailto:${part.value}`} dir="ltr" className="book-desc-email">
            {part.value}
          </a>
        ) : (
          part.value
        )
      )}
    </>
  );
}

export function BookDescription({ text }: { text: string }) {
  const { verse, verseCaption, heading, paragraphs } = parseDescription(text);

  return (
    <div className="book-detail-desc">
      {verse && (
        <blockquote className="book-desc-verse">
          <p className="book-desc-verse__text">
            <span aria-hidden="true">﴿</span>
            {verse}
            <span aria-hidden="true">﴾</span>
          </p>
          {verseCaption.map((line) => (
            <p key={line} className="book-desc-verse__caption">
              {line}
            </p>
          ))}
        </blockquote>
      )}
      {heading && <p className="book-desc-heading">{heading}</p>}
      {paragraphs.map((p, i) => (
        <p key={i}>
          <RichText text={p} />
        </p>
      ))}
    </div>
  );
}
