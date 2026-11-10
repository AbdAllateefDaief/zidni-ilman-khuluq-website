export type AppType = "play" | "telegram" | "drive";

export type Book = {
  id: number;
  title: string;
  slug: string;
  description: string;
  sortOrder: number;
  coverFront: string | null;
  coverBack: string | null;
  /** رابط إضافي للكتاب، ونوعه يحدد الأيقونة والنص */
  appUrl: string | null;
  appType: AppType | null;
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
