import { Router } from "express";
import type { NextFunction, Request, Response } from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { z } from "zod";
import { uploadsDir } from "../lib/paths.js";
import { IMAGE_WIDTHS } from "../lib/resizedImages.js";
import { prisma } from "../lib/prisma.js";
import { requireAdmin, requireOwner, signAdminToken } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { accountRouter, adminsRouter } from "./admins.js";
import { slugifyArabic } from "../utils/slug.js";

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

export class UploadRejectedError extends Error {}

/** الامتداد يُشتق من النوع المسموح لا من اسم الملف، فلا يُرفع html أو svg بهيئة صورة. */
const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    cb(null, `${Date.now()}-${randomUUID().slice(0, 8)}${IMAGE_EXTENSIONS[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!IMAGE_EXTENSIONS[file.mimetype]) {
      cb(new UploadRejectedError("يُسمح بصور JPG وPNG وWebP وAVIF وGIF فقط"));
      return;
    }
    cb(null, true);
  },
});

const receiveCovers = upload.fields([
  { name: "coverFront", maxCount: 1 },
  { name: "coverBack", maxCount: 1 },
]);

/** نوع الملف المُعلَن لا يكفي: نتأكد أن كل غلاف صورة تُقرأ فعلًا قبل قبوله. */
async function verifyCovers(req: Request, res: Response, next: NextFunction) {
  const files = coverFiles(req);
  try {
    for (const file of [...(files.coverFront ?? []), ...(files.coverBack ?? [])]) {
      const { width, height } = await sharp(file.path).metadata();
      if (!width || !height) throw new Error("empty image");
    }
  } catch {
    discardUploads(req);
    res.status(400).json({ error: "أحد الملفات ليس صورة صالحة" });
    return;
  }
  next();
}

const coverUpload = [receiveCovers, verifyCovers];

type CoverFiles = {
  coverFront?: Express.Multer.File[];
  coverBack?: Express.Multer.File[];
};

function coverFiles(req: Request): CoverFiles {
  return (req.files ?? {}) as CoverFiles;
}

/** عند فشل الطلب لا نترك الصور المرفوعة يتيمة في المجلد. */
function discardUploads(req: Request) {
  const files = coverFiles(req);
  for (const file of [...(files.coverFront ?? []), ...(files.coverBack ?? [])]) {
    fs.rm(file.path, { force: true }, (err) => {
      if (err) console.error(err);
    });
  }
}

/**
 * يحذف صور الأغلفة التي لم يعد أي كتاب يستخدمها، مع نسخها المصغّرة.
 * الأغلفة المرفقة مع الكود في uploads/books تبقى.
 */
async function removeUnusedCovers(covers: (string | null)[]) {
  for (const cover of new Set(covers)) {
    if (!cover || !cover.startsWith("/uploads/") || cover.startsWith("/uploads/books/")) continue;
    const stillUsed = await prisma.book.count({
      where: { OR: [{ coverFront: cover }, { coverBack: cover }] },
    });
    if (stillUsed > 0) continue;

    const relative = cover.slice("/uploads/".length);
    const file = path.resolve(uploadsDir, relative);
    if (!file.startsWith(uploadsDir + path.sep)) continue;
    const variants = IMAGE_WIDTHS.map((w) => path.join(uploadsDir, ".cache", `${relative}.${w}.webp`));
    for (const target of [file, ...variants]) {
      await fs.promises.rm(target, { force: true }).catch((err) => console.error(err));
    }
  }
}

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export const adminRouter = Router();

const loginSchema = z.object({
  username: z.string().min(2),
  password: z.string().min(6),
});

adminRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "بيانات الدخول غير صالحة" });
    }
    const admin = await prisma.admin.findUnique({
      where: { username: parsed.data.username },
    });
    if (!admin) return res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });

    const ok = await bcrypt.compare(parsed.data.password, admin.passwordHash);
    if (!ok) return res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });

    if (!admin.active) {
      return res.status(403).json({ error: "هذا الحساب موقوف، تواصل مع مدير المشرفين" });
    }

    res.json({
      token: signAdminToken(admin),
      admin: {
        id: admin.id,
        username: admin.username,
        role: admin.role,
        active: admin.active,
        createdAt: admin.createdAt,
      },
    });
  })
);

adminRouter.use(requireAdmin);
adminRouter.use(accountRouter);
adminRouter.use("/admins", requireOwner, adminsRouter);

adminRouter.get(
  "/books",
  asyncHandler(async (_req, res) => {
    const books = await prisma.book.findMany({ orderBy: { sortOrder: "asc" } });
    res.json(books);
  })
);

const httpUrl = z
  .string()
  .url("رابط الكتاب غير صالح")
  .refine((value) => /^https?:\/\//i.test(value), "رابط الكتاب يجب أن يبدأ بـ https://");

const APP_TYPES = ["play", "telegram", "drive"] as const;
const PDF_TYPES = ["telegram", "drive"] as const;

const bookBodySchema = z.object({
  title: z.string().trim().min(2, "عنوان الكتاب قصير جدًا"),
  description: z.string().trim().min(10, "الوصف يجب ألا يقل عن 10 أحرف"),
  sortOrder: z.coerce
    .number()
    .int("الترتيب يجب أن يكون رقمًا صحيحًا")
    .min(0, "الترتيب غير صالح")
    .max(999, "الترتيب غير صالح"),
  appUrl: httpUrl.optional().or(z.literal("")),
  appType: z.string().optional(),
  pdfUrl: httpUrl.optional().or(z.literal("")),
  pdfType: z.string().optional(),
  published: z
    .union([z.boolean(), z.string()])
    .transform((v) => v === true || v === "true"),
  slug: z.string().optional(),
});

function firstIssue(error: z.ZodError, fallback: string) {
  return error.issues[0]?.message ?? fallback;
}

type LinkCheck = { ok: true; value: Record<string, string | null> } | { ok: false; error: string };

/** الرابط ونوعه يُحفظان معًا: رابط فارغ يحذف الاثنين، ورابط بلا نوع صالح مرفوض. */
function linkPair(
  url: string | undefined,
  type: string | undefined,
  keys: [string, string],
  allowed: readonly string[],
  missingType: string
): LinkCheck {
  const [urlKey, typeKey] = keys;
  if (url === undefined) return { ok: true, value: {} };
  if (!url) return { ok: true, value: { [urlKey]: null, [typeKey]: null } };
  if (!type) return { ok: false, error: missingType };
  if (!allowed.includes(type)) return { ok: false, error: "نوع الرابط غير صالح" };
  return { ok: true, value: { [urlKey]: url, [typeKey]: type } };
}

/** رابط تطبيق الكتاب ورابط نسخته الإلكترونية (PDF) */
function bookLinks(data: { appUrl?: string; appType?: string; pdfUrl?: string; pdfType?: string }): LinkCheck {
  const app = linkPair(data.appUrl, data.appType, ["appUrl", "appType"], APP_TYPES,
    "اختر نوع رابط التطبيق: Google Play أو تلغرام أو Google Drive");
  if (!app.ok) return app;
  const pdf = linkPair(data.pdfUrl, data.pdfType, ["pdfUrl", "pdfType"], PDF_TYPES,
    "اختر نوع رابط الكتاب (PDF): تلغرام أو Google Drive");
  if (!pdf.ok) return pdf;
  return { ok: true, value: { ...app.value, ...pdf.value } };
}

adminRouter.post(
  "/books",
  coverUpload,
  asyncHandler(async (req, res) => {
    const parsed = bookBodySchema.safeParse(req.body);
    if (!parsed.success) {
      discardUploads(req);
      return res.status(400).json({ error: firstIssue(parsed.error, "تحقق من الحقول المطلوبة") });
    }
    const link = bookLinks(parsed.data);
    if (!link.ok) {
      discardUploads(req);
      return res.status(400).json({ error: link.error });
    }
    const files = coverFiles(req);
    const slug = parsed.data.slug?.trim() || slugifyArabic(parsed.data.title);
    const book = await prisma.book.create({
      data: {
        title: parsed.data.title,
        slug,
        description: parsed.data.description,
        sortOrder: parsed.data.sortOrder,
        ...link.value,
        published: parsed.data.published,
        coverFront: files.coverFront?.[0]
          ? `/uploads/${files.coverFront[0].filename}`
          : null,
        coverBack: files.coverBack?.[0]
          ? `/uploads/${files.coverBack[0].filename}`
          : null,
      },
    });
    res.status(201).json(book);
  })
);

adminRouter.put(
  "/books/:id",
  coverUpload,
  asyncHandler(async (req, res) => {
    const id = parseId(String(req.params.id));
    if (id === null) {
      discardUploads(req);
      return res.status(400).json({ error: "معرّف غير صالح" });
    }

    const parsed = bookBodySchema.partial().safeParse(req.body ?? {});
    if (!parsed.success) {
      discardUploads(req);
      return res.status(400).json({ error: firstIssue(parsed.error, "بيانات غير صالحة") });
    }

    const link = bookLinks(parsed.data);
    if (!link.ok) {
      discardUploads(req);
      return res.status(400).json({ error: link.error });
    }
    const files = coverFiles(req);
    const before = await prisma.book.findUnique({ where: { id } });
    if (!before) {
      discardUploads(req);
      return res.status(404).json({ error: "العنصر غير موجود" });
    }

    const book = await prisma.book.update({
      where: { id },
      data: {
        ...(parsed.data.title !== undefined && { title: parsed.data.title }),
        ...(parsed.data.description !== undefined && {
          description: parsed.data.description,
        }),
        ...(parsed.data.sortOrder !== undefined && {
          sortOrder: parsed.data.sortOrder,
        }),
        ...link.value,
        ...(parsed.data.published !== undefined && {
          published: parsed.data.published,
        }),
        ...(parsed.data.slug !== undefined &&
          parsed.data.slug && { slug: parsed.data.slug }),
        ...(files.coverFront?.[0] && {
          coverFront: `/uploads/${files.coverFront[0].filename}`,
        }),
        ...(files.coverBack?.[0] && {
          coverBack: `/uploads/${files.coverBack[0].filename}`,
        }),
      },
    });
    await removeUnusedCovers([before.coverFront, before.coverBack]);
    res.json(book);
  })
);

adminRouter.delete(
  "/books/:id",
  asyncHandler(async (req, res) => {
    const id = parseId(String(req.params.id));
    if (id === null) return res.status(400).json({ error: "معرّف غير صالح" });
    const book = await prisma.book.delete({ where: { id } });
    await removeUnusedCovers([book.coverFront, book.coverBack]);
    res.status(204).send();
  })
);

adminRouter.patch(
  "/settings",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      supervisorPhone: z.string().min(8).optional(),
      aboutText: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "بيانات غير صالحة" });

    const settings = await prisma.siteSettings.upsert({
      where: { id: 1 },
      update: parsed.data,
      create: { id: 1, ...parsed.data, supervisorPhone: parsed.data.supervisorPhone ?? "+963968346818" },
    });
    res.json(settings);
  })
);

adminRouter.use((err: unknown, req: Request, _res: Response, next: NextFunction) => {
  discardUploads(req);
  next(err);
});
