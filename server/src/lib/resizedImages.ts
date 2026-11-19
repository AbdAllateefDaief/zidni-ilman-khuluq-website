import fs from "fs";
import path from "path";
import sharp from "sharp";
import type { RequestHandler } from "express";
import { uploadsDir } from "./paths.js";

/** المقاسات المسموح بها فقط، حتى لا يملأ أحدٌ القرص بنسخ عشوائية */
export const IMAGE_WIDTHS = [160, 240, 320, 480, 720] as const;

const SOURCE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const cacheDir = path.join(uploadsDir, ".cache");

// تحويل واحد لكل ملف حتى لو طلبه زوّار كثيرون في اللحظة نفسها
const inFlight = new Map<string, Promise<void>>();

async function render(source: string, target: string, width: number) {
  await fs.promises.mkdir(path.dirname(target), { recursive: true });
  const temp = `${target}.${process.pid}.tmp`;
  await sharp(source)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(temp);
  await fs.promises.rename(temp, target);
}

/**
 * يخدم نسخة WebP مصغّرة من صورة مرفوعة عند طلب `?w=320` مثلًا،
 * ويحفظها في `uploads/.cache` لتُعاد مباشرة في المرات التالية.
 * أي طلب بلا مقاس صالح يمرّ إلى الملف الأصلي كما هو.
 */
export const resizedImages: RequestHandler = async (req, res, next) => {
  const width = Number(req.query.w);
  if (!IMAGE_WIDTHS.includes(width as (typeof IMAGE_WIDTHS)[number])) return next();

  let relative: string;
  try {
    relative = decodeURIComponent(req.path).replace(/^\/+/, "");
  } catch {
    return next();
  }
  const source = path.resolve(uploadsDir, relative);
  if (
    !source.startsWith(uploadsDir + path.sep) ||
    source.startsWith(cacheDir + path.sep) ||
    !SOURCE_EXT.has(path.extname(source).toLowerCase())
  ) {
    return next();
  }

  try {
    const sourceStat = await fs.promises.stat(source);
    const target = path.join(cacheDir, `${relative}.${width}.webp`);
    const targetStat = await fs.promises.stat(target).catch(() => null);

    if (!targetStat || targetStat.mtimeMs < sourceStat.mtimeMs) {
      let job = inFlight.get(target);
      if (!job) {
        job = render(source, target, width).finally(() => inFlight.delete(target));
        inFlight.set(target, job);
      }
      await job;
    }

    res.sendFile(target, { maxAge: "30d", headers: { "Content-Type": "image/webp" } });
  } catch (err) {
    // تعذّر التصغير (ملف مفقود أو صورة لا تُقرأ): يُخدَم الملف الأصلي كما هو
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") console.error("Image resize failed:", relative, err);
    next();
  }
};
