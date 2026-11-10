import type { ComponentType, SVGProps } from "react";
import { IconGoogleDriveBrand, IconGooglePlayBrand, IconTelegramBrand } from "../components/Icons";
import type { AppType, Book } from "../types";

type AppLinkInfo = {
  /** اسم المنصة كما يظهر في لوحة الإدارة */
  name: string;
  /** نص الزر في صفحة الكتاب */
  label: string;
  /** نص الزر المختصر في بطاقة الكتاب */
  cardLabel: string;
  Icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;
  hosts: string[];
  placeholder: string;
};

export const APP_TYPES: AppType[] = ["play", "telegram", "drive"];

export const APP_LINKS: Record<AppType, AppLinkInfo> = {
  play: {
    name: "Google Play",
    label: "التطبيق على Google Play",
    cardLabel: "رابط التطبيق",
    Icon: IconGooglePlayBrand,
    hosts: ["play.google.com"],
    placeholder: "https://play.google.com/store/apps/...",
  },
  telegram: {
    name: "تلغرام",
    label: "الكتاب على تلغرام",
    cardLabel: "تلغرام",
    Icon: IconTelegramBrand,
    hosts: ["t.me", "telegram.me", "telegram.dog"],
    placeholder: "https://t.me/...",
  },
  drive: {
    name: "Google Drive",
    label: "الكتاب على Google Drive",
    cardLabel: "Google Drive",
    Icon: IconGoogleDriveBrand,
    hosts: ["drive.google.com", "docs.google.com"],
    placeholder: "https://drive.google.com/...",
  },
};

/** يتعرّف على نوع الرابط من عنوانه، لاقتراحه في لوحة الإدارة */
export function detectAppType(url: string): AppType | null {
  let host: string;
  try {
    host = new URL(url.trim()).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
  return APP_TYPES.find((type) => APP_LINKS[type].hosts.includes(host)) ?? null;
}

/** رابط الكتاب الإضافي مع بيانات عرضه، أو null إن لم يكن له رابط */
export function bookAppLink(book: Book) {
  if (!book.appUrl) return null;
  const type = book.appType ?? detectAppType(book.appUrl) ?? "play";
  return { type, url: book.appUrl, ...APP_LINKS[type] };
}
