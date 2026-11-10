import type { ComponentType, SVGProps } from "react";
import { IconGoogleDriveBrand, IconGooglePlayBrand, IconTelegramBrand } from "../components/Icons";
import type { AppType, Book, PdfType } from "../types";

type Platform = {
  /** اسم المنصة كما يظهر في لوحة الإدارة */
  name: string;
  Icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;
  hosts: string[];
  placeholder: string;
};

const PLATFORMS: Record<AppType, Platform> = {
  play: {
    name: "Google Play",
    Icon: IconGooglePlayBrand,
    hosts: ["play.google.com"],
    placeholder: "https://play.google.com/store/apps/...",
  },
  telegram: {
    name: "تلغرام",
    Icon: IconTelegramBrand,
    hosts: ["t.me", "telegram.me", "telegram.dog"],
    placeholder: "https://t.me/...",
  },
  drive: {
    name: "Google Drive",
    Icon: IconGoogleDriveBrand,
    hosts: ["drive.google.com", "docs.google.com"],
    placeholder: "https://drive.google.com/...",
  },
};

type LinkText = {
  /** نص الزر في صفحة الكتاب */
  label: string;
  /** نص الزر المختصر في بطاقة الكتاب */
  cardLabel: string;
};

export const APP_TYPES: AppType[] = ["play", "telegram", "drive"];
export const PDF_TYPES: PdfType[] = ["telegram", "drive"];

const APP_TEXT: Record<AppType, LinkText> = {
  play: { label: "التطبيق على Google Play", cardLabel: "رابط التطبيق" },
  telegram: { label: "تحميل التطبيق من تلغرام", cardLabel: "لتحميل التطبيق" },
  drive: { label: "تحميل التطبيق من Google Drive", cardLabel: "لتحميل التطبيق" },
};

const PDF_TEXT: Record<PdfType, LinkText> = {
  telegram: { label: "الكتاب PDF على تلغرام", cardLabel: "الكتاب PDF" },
  drive: { label: "تحميل الكتاب PDF من Google Drive", cardLabel: "الكتاب PDF" },
};

export function platform(type: AppType) {
  return PLATFORMS[type];
}

/** يتعرّف على منصة الرابط من عنوانه، ضمن الأنواع المسموح بها فقط */
export function detectLinkType<T extends AppType>(url: string, allowed: readonly T[]): T | null {
  let host: string;
  try {
    host = new URL(url.trim()).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
  return allowed.find((type) => PLATFORMS[type].hosts.includes(host)) ?? null;
}

/** رابط تطبيق الكتاب مع بيانات عرضه، أو null */
export function bookAppLink(book: Book) {
  if (!book.appUrl) return null;
  const type = book.appType ?? detectLinkType(book.appUrl, APP_TYPES) ?? "play";
  return { type, url: book.appUrl, ...PLATFORMS[type], ...APP_TEXT[type] };
}

/** رابط النسخة الإلكترونية (PDF) مع بيانات عرضه، أو null. يُعرض داخل صفحة الكتاب فقط */
export function bookPdfLink(book: Book) {
  if (!book.pdfUrl) return null;
  const type = book.pdfType ?? detectLinkType(book.pdfUrl, PDF_TYPES) ?? "drive";
  return { type, url: book.pdfUrl, ...PLATFORMS[type], ...PDF_TEXT[type] };
}
