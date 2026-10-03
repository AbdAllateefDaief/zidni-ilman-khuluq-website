export type Book = {
  id: number;
  title: string;
  slug: string;
  description: string;
  sortOrder: number;
  coverFront: string | null;
  coverBack: string | null;
  googlePlayUrl: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SiteSettings = {
  supervisorPhone: string;
  aboutText: string;
};
