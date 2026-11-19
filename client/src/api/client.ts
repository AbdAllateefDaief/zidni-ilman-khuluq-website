import type { AdminAccount, Book, SiteSettings } from "../types";

const TOKEN_KEY = "zidni_admin_token";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new ApiError("تعذّر الاتصال بالخادم. تحقّق من الاتصال وحاول مجددًا.", 0);
  }
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fallback = res.status >= 500 ? "الخدمة غير متاحة حاليًا. حاول بعد قليل." : "حدث خطأ";
    throw new ApiError((data as { error?: string }).error ?? fallback, res.status);
  }
  return data as T;
}

function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

export async function fetchSettings(): Promise<SiteSettings> {
  return parseJson(await request("/api/settings"));
}

export async function fetchBooks(): Promise<Book[]> {
  return parseJson(await request("/api/books"));
}

export async function fetchBook(slug: string): Promise<Book> {
  return parseJson(await request(`/api/books/${encodeURIComponent(slug)}`));
}

export async function adminLogin(username: string, password: string) {
  const res = await request("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return parseJson<{ token: string; admin: AdminAccount }>(res);
}

export async function adminFetchMe(): Promise<AdminAccount> {
  return parseJson(await request("/api/admin/me", { headers: authHeaders() }));
}

export async function adminChangePassword(currentPassword: string, newPassword: string) {
  const res = await request("/api/admin/me/password", {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  return parseJson<{ token: string }>(res);
}

export async function adminFetchAccounts(): Promise<AdminAccount[]> {
  return parseJson(await request("/api/admin/admins", { headers: authHeaders() }));
}

export async function adminCreateAccount(username: string, password: string): Promise<AdminAccount> {
  const res = await request("/api/admin/admins", {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return parseJson(res);
}

export async function adminUpdateAccount(
  id: number,
  changes: { username?: string; password?: string; active?: boolean }
): Promise<AdminAccount> {
  const res = await request(`/api/admin/admins/${id}`, {
    method: "PATCH",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
  return parseJson(res);
}

export async function adminDeleteAccount(id: number): Promise<void> {
  const res = await request(`/api/admin/admins/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) await parseJson(res);
}

export async function adminFetchBooks(): Promise<Book[]> {
  return parseJson(await request("/api/admin/books", { headers: authHeaders() }));
}

export async function adminSaveBook(data: FormData, id?: number): Promise<Book> {
  const url = id ? `/api/admin/books/${id}` : "/api/admin/books";
  const res = await request(url, {
    method: id ? "PUT" : "POST",
    headers: authHeaders(),
    body: data,
  });
  return parseJson(res);
}

export async function adminDeleteBook(id: number): Promise<void> {
  const res = await request(`/api/admin/books/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) await parseJson(res);
}

export function mediaUrl(path: string | null | undefined): string | null {
  return path || null;
}

/** المقاسات التي يولّدها الخادم من الصور المرفوعة (WebP) */
const IMAGE_WIDTHS = [160, 240, 320, 480, 720];

/** رابط نسخة مصغّرة من صورة مرفوعة، مع البدائل لشاشات الكثافة العالية */
export function resizedImage(path: string, width: number) {
  if (!path.startsWith("/uploads/")) return { src: path, srcSet: undefined };
  return {
    src: `${path}?w=${width}`,
    srcSet: IMAGE_WIDTHS.map((w) => `${path}?w=${w} ${w}w`).join(", "),
  };
}
