import { useCallback, useEffect, useState } from "react";
import { fetchBooks } from "../api/client";
import type { Book } from "../types";

export type LoadStatus = "loading" | "ready" | "error";

export function useBooks() {
  const [state, setState] = useState<{ books: Book[]; status: LoadStatus }>({
    books: [],
    status: "loading",
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    fetchBooks()
      .then((books) => {
        if (alive) setState({ books, status: "ready" });
      })
      .catch((err: unknown) => {
        console.error(err);
        if (alive) setState({ books: [], status: "error" });
      });
    return () => {
      alive = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ books: [], status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
}
