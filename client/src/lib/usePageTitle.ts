import { useEffect } from "react";
import { SITE_NAME } from "./brand";

export function usePageTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE_NAME}` : SITE_NAME;
  }, [title]);
}
