import { Router } from "express";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import {
  adminPublicSelect,
  hashPassword,
  passwordSchema,
  ROLE_ADMIN,
  ROLE_OWNER,
  usernameSchema,
} from "../lib/adminAccounts.js";
import { prisma } from "../lib/prisma.js";
import { signAdminToken } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const USERNAME_TAKEN = "اسم المستخدم مستخدم بالفعل";

function isUniqueViolation(err: unknown) {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
}

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "بيانات غير صالحة";
}

function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** ما يخص الحساب نفسه، لكل مشرف. */
export const accountRouter = Router();

accountRouter.get(
  "/me",
  asyncHandler(async (req, res) => {
    const me = await prisma.admin.findUnique({
      where: { id: req.admin!.adminId },
      select: adminPublicSelect,
    });
    res.json(me);
  })
);

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "أدخل كلمة المرور الحالية"),
  newPassword: passwordSchema,
});

accountRouter.post(
  "/me/password",
  asyncHandler(async (req, res) => {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed.error) });

    const admin = await prisma.admin.findUniqueOrThrow({ where: { id: req.admin!.adminId } });
    const ok = await bcrypt.compare(parsed.data.currentPassword, admin.passwordHash);
    if (!ok) return res.status(400).json({ error: "كلمة المرور الحالية غير صحيحة" });

    const updated = await prisma.admin.update({
      where: { id: admin.id },
      data: {
        passwordHash: await hashPassword(parsed.data.newPassword),
        tokenVersion: { increment: 1 },
      },
    });
    // الجلسات الأخرى تنتهي، وهذه الجلسة تحصل على رمز جديد
    res.json({ token: signAdminToken(updated) });
  })
);

/** إدارة حسابات المشرفين، لمدير المشرفين فقط. */
export const adminsRouter = Router();

adminsRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const admins = await prisma.admin.findMany({
      select: adminPublicSelect,
      orderBy: [{ role: "desc" }, { createdAt: "asc" }],
    });
    res.json(admins);
  })
);

const createAdminSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
});

adminsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const parsed = createAdminSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed.error) });
    try {
      const admin = await prisma.admin.create({
        data: {
          username: parsed.data.username,
          passwordHash: await hashPassword(parsed.data.password),
          role: ROLE_ADMIN,
        },
        select: adminPublicSelect,
      });
      res.status(201).json(admin);
    } catch (err) {
      if (isUniqueViolation(err)) return res.status(409).json({ error: USERNAME_TAKEN });
      throw err;
    }
  })
);

const updateAdminSchema = z.object({
  username: usernameSchema.optional(),
  password: passwordSchema.optional(),
  active: z.boolean().optional(),
});

adminsRouter.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "معرّف غير صالح" });

    const parsed = updateAdminSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed.error) });
    const { username, password, active } = parsed.data;

    const target = await prisma.admin.findUnique({ where: { id } });
    if (!target) return res.status(404).json({ error: "الحساب غير موجود" });

    if (target.role === ROLE_OWNER) {
      if (active === false) {
        return res.status(400).json({ error: "لا يمكن إيقاف حساب المدير" });
      }
      if (password !== undefined) {
        return res.status(400).json({ error: "غيّر كلمة مرورك من صفحة «حسابي»" });
      }
    }

    const endsSessions = password !== undefined || active === false;
    try {
      const admin = await prisma.admin.update({
        where: { id },
        data: {
          ...(username !== undefined && { username }),
          ...(password !== undefined && { passwordHash: await hashPassword(password) }),
          ...(active !== undefined && { active }),
          ...(endsSessions && { tokenVersion: { increment: 1 } }),
        },
        select: adminPublicSelect,
      });
      res.json(admin);
    } catch (err) {
      if (isUniqueViolation(err)) return res.status(409).json({ error: USERNAME_TAKEN });
      throw err;
    }
  })
);

adminsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) return res.status(400).json({ error: "معرّف غير صالح" });

    const target = await prisma.admin.findUnique({ where: { id } });
    if (!target) return res.status(404).json({ error: "الحساب غير موجود" });
    if (target.role === ROLE_OWNER) {
      return res.status(400).json({ error: "لا يمكن حذف حساب المدير" });
    }

    await prisma.admin.delete({ where: { id } });
    res.status(204).send();
  })
);
