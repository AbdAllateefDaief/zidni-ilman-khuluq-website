export type AppType = "play" | "telegram" | "drive";
export type PdfType = "telegram" | "drive";

export type Book = {
  id: number;
  title: string;
  slug: string;
  description: string;
  sortOrder: number;
  coverFront: string | null;
  coverBack: string | null;
  /** رابط تطبيق الكتاب، ونوعه يحدد الأيقونة والنص */
  appUrl: string | null;
  appType: AppType | null;
  /** رابط النسخة الإلكترونية (PDF)، يظهر في صفحة الكتاب فقط */
  pdfUrl: string | null;
  pdfType: PdfType | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminAccount = {
  id: number;
  username: string;
  role: "owner" | "admin";
  active: boolean;
  createdAt: string;
};

export type SiteSettings = {
  supervisorPhone: string;
  aboutText: string;
};
