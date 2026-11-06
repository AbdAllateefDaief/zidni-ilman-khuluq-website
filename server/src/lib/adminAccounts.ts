import bcrypt from "bcryptjs";
import { z } from "zod";

export const ROLE_OWNER = "owner";
export const ROLE_ADMIN = "admin";

const BCRYPT_ROUNDS = 12;
/** bcrypt يتجاهل ما بعد 72 بايت، فنرفض الأطول بدل قطعها بصمت. */
const BCRYPT_MAX_BYTES = 72;

export const usernameSchema = z
  .string()
  .trim()
  .regex(
    /^[\p{L}\p{N}._-]{3,32}$/u,
    "اسم المستخدم من 3 إلى 32 حرفًا أو رقمًا، بلا مسافات"
  );

export const passwordSchema = z
  .string()
  .min(10, "كلمة المرور يجب ألا تقل عن 10 أحرف")
  .refine(
    (value) => Buffer.byteLength(value, "utf8") <= BCRYPT_MAX_BYTES,
    "كلمة المرور طويلة جدًا"
  );

export function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/** الحقول الآمنة للإرسال إلى المتصفح؛ لا تتضمن تجزئة كلمة المرور أبدًا. */
export const adminPublicSelect = {
  id: true,
  username: true,
  role: true,
  active: true,
  createdAt: true,
} as const;
