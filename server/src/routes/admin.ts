import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAdmin } from "../middleware/auth.js";
import { slugifyArabic } from "../utils/slug.js";

const uploadDir = path.resolve("uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^\w.\-]+/g, "_");
    cb(null, `${Date.now()}-${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("يُسمح بالصور فقط"));
      return;
    }
    cb(null, true);
  },
});

export const adminRouter = Router();

const loginSchema = z.object({
  username: z.string().min(2),
  password: z.string().min(6),
});

adminRouter.post("/login", async (req, res) => {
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

  const secret = process.env.JWT_SECRET;
  if (!secret) return res.status(500).json({ error: "خطأ في الإعداد" });

  const token = jwt.sign(
    { adminId: admin.id, username: admin.username },
    secret,
    { expiresIn: "7d" }
  );
  res.json({ token, username: admin.username });
});

adminRouter.use(requireAdmin);

adminRouter.get("/books", async (_req, res) => {
  const books = await prisma.book.findMany({ orderBy: { sortOrder: "asc" } });
  res.json(books);
});

const bookBodySchema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  sortOrder: z.coerce.number().int().min(0).max(999),
  googlePlayUrl: z.string().url().optional().or(z.literal("")),
  published: z
    .union([z.boolean(), z.string()])
    .transform((v) => v === true || v === "true"),
  slug: z.string().optional(),
});

adminRouter.post(
  "/books",
  upload.fields([
    { name: "coverFront", maxCount: 1 },
    { name: "coverBack", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const parsed = bookBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "تحقق من الحقول المطلوبة" });
      }
      const files = req.files as {
        coverFront?: Express.Multer.File[];
        coverBack?: Express.Multer.File[];
      };
      const slug = parsed.data.slug?.trim() || slugifyArabic(parsed.data.title);
      const book = await prisma.book.create({
        data: {
          title: parsed.data.title,
          slug,
          description: parsed.data.description,
          sortOrder: parsed.data.sortOrder,
          googlePlayUrl: parsed.data.googlePlayUrl || null,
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
    } catch {
      res.status(500).json({ error: "تعذّر إنشاء الكتاب" });
    }
  }
);

adminRouter.put(
  "/books/:id",
  upload.fields([
    { name: "coverFront", maxCount: 1 },
    { name: "coverBack", maxCount: 1 },
  ]),
  async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "معرّف غير صالح" });

    const existing = await prisma.book.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "الكتاب غير موجود" });

    const parsed = bookBodySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "بيانات غير صالحة" });
    }

    const files = req.files as {
      coverFront?: Express.Multer.File[];
      coverBack?: Express.Multer.File[];
    };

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
        ...(parsed.data.googlePlayUrl !== undefined && {
          googlePlayUrl: parsed.data.googlePlayUrl || null,
        }),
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
    res.json(book);
  }
);

adminRouter.delete("/books/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "معرّف غير صالح" });
  await prisma.book.delete({ where: { id } });
  res.status(204).send();
});

adminRouter.patch("/settings", async (req, res) => {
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
});
