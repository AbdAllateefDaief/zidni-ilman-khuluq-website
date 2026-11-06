import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const publicRouter = Router();

publicRouter.get(
  "/settings",
  asyncHandler(async (_req, res) => {
    const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
    res.json(
      settings ?? {
        supervisorPhone: "+963968346818",
        aboutText: "",
      }
    );
  })
);

publicRouter.get(
  "/books",
  asyncHandler(async (_req, res) => {
    const books = await prisma.book.findMany({
      where: { published: true },
      orderBy: { sortOrder: "asc" },
    });
    res.json(books);
  })
);

publicRouter.get(
  "/books/:slug",
  asyncHandler(async (req, res) => {
    const book = await prisma.book.findFirst({
      where: { slug: String(req.params.slug), published: true },
    });
    if (!book) return res.status(404).json({ error: "الكتاب غير موجود" });
    res.json(book);
  })
);
