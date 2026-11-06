import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ROLE_OWNER } from "../lib/adminAccounts.js";
import { prisma } from "../lib/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export type AuthPayload = { adminId: number; username: string; role: string };

type TokenClaims = { adminId: number; v?: number };

declare global {
  namespace Express {
    interface Request {
      admin?: AuthPayload;
    }
  }
}

function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET missing");
  return secret;
}

export function signAdminToken(admin: { id: number; tokenVersion: number }) {
  return jwt.sign({ adminId: admin.id, v: admin.tokenVersion }, jwtSecret(), {
    expiresIn: "7d",
  });
}

function readClaims(token: string): TokenClaims | null {
  try {
    return jwt.verify(token, jwtSecret(), { algorithms: ["HS256"] }) as TokenClaims;
  } catch {
    return null;
  }
}

/**
 * الحساب يُقرأ من قاعدة البيانات مع كل طلب، فإيقافه أو حذفه أو تغيير كلمة مروره
 * يُنهي جلساته فورًا بدل انتظار انتهاء صلاحية الرمز.
 */
export const requireAdmin = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "غير مصرّح" });
  }
  const claims = readClaims(header.slice(7));
  const admin = claims
    ? await prisma.admin.findUnique({ where: { id: claims.adminId } })
    : null;
  if (!admin || !admin.active || admin.tokenVersion !== claims?.v) {
    return res.status(401).json({ error: "جلسة منتهية أو غير صالحة" });
  }
  req.admin = { adminId: admin.id, username: admin.username, role: admin.role };
  next();
});

export function requireOwner(req: Request, res: Response, next: NextFunction) {
  if (req.admin?.role !== ROLE_OWNER) {
    return res.status(403).json({ error: "هذه الصفحة لمدير المشرفين فقط" });
  }
  next();
}
