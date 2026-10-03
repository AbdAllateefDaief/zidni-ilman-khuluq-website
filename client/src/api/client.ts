import type { Book, SiteSettings } from "../types";

const TOKEN_KEY = "zidni_admin_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? "حدث خطأ");
  }
  return data as T;
}

export async function fetchSettings(): Promise<SiteSettings> {
  const res = await fetch("/api/settings");
  return parseJson(res);
}

export async function fetchBooks(): Promise<Book[]> {
  const res = await fetch("/api/books");
  return parseJson(res);
}

export async function fetchBook(slug: string): Promise<Book> {
  const res = await fetch(`/api/books/${slug}`);
  return parseJson(res);
}

export async function adminLogin(username: string, password: string) {
  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return parseJson<{ token: string; username: string }>(res);
}

export async function adminFetchBooks(): Promise<Book[]> {
  const token = getToken();
  const res = await fetch("/api/admin/books", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson(res);
}

export async function adminSaveBook(
  data: FormData,
  id?: number
): Promise<Book> {
  const token = getToken();
  const url = id ? `/api/admin/books/${id}` : "/api/admin/books";
  const res = await fetch(url, {
    method: id ? "PUT" : "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: data,
  });
  return parseJson(res);
}

export async function adminDeleteBook(id: number): Promise<void> {
  const token = getToken();
  const res = await fetch(`/api/admin/books/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error ?? "تعذّر الحذف");
  }
}

export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return path.startsWith("http") ? path : path;
}
