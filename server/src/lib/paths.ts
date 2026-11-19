import path from "path";
import { fileURLToPath } from "url";

export const serverRoot =path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** مسار ثابت مهما كان مجلد التشغيل (يعمل من src ومن dist). */
export const uploadsDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(serverRoot, "uploads");

export const clientDist = path.resolve(serverRoot, "../client/dist");
