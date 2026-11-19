import fs from "fs";
import path from "path";
import { z } from "zod";
import { hashPassword, passwordSchema, ROLE_OWNER, usernameSchema } from "./lib/adminAccounts.js";
import { serverRoot, uploadsDir } from "./lib/paths.js";
import { prisma } from "./lib/prisma.js";

const contentSchema = z.object({
  settings: z.object({ supervisorPhone: z.string(), aboutText: z.string() }).nullable(),
  books: z.array(
    z.object({
      title: z.string(),
      slug: z.string(),
      description: z.string(),
      sortOrder: z.number(),
      coverFront: z.string().nullable(),
      coverBack: z.string().nullable(),
      appUrl: z.string().nullable(),
      appType: z.string().nullable(),
      pdfUrl: z.string().nullable(),
      pdfType: z.string().nullable(),
      published: z.boolean(),
    })
  ),
});

const DEFAULT_PHONE = "+963968346818";

/** الأغلفة المرفقة مع الكود تُنسخ إلى مجلد الرفع إن كان خارج المشروع (قرص الاستضافة الدائم). */
function copyShippedCovers() {
  const shipped = path.join(serverRoot, "uploads", "books");
  const target = path.join(uploadsDir, "books");
  if (path.resolve(shipped) === path.resolve(target) || !fs.existsSync(shipped)) return;
  fs.mkdirSync(target, { recursive: true });
  for (const name of fs.readdirSync(shipped)) {
    const to = path.join(target, name);
    if (!fs.existsSync(to)) fs.copyFileSync(path.join(shipped, name), to);
  }
}

/** قاعدة بيانات جديدة تمامًا تُملأ بمحتوى الموقع المحفوظ مع الكود. لا يُستورد شيء بعد ذلك أبدًا. */
async function importContentOnce() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  if (settings) return;

  const file = path.join(serverRoot, "prisma", "content.json");
  const content = fs.existsSync(file)
    ? contentSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")))
    : null;

  const bookCount = await prisma.book.count();
  if (content && bookCount === 0 && content.books.length > 0) {
    await prisma.book.createMany({ data: content.books });
    console.log(`Imported ${content.books.length} books from prisma/content.json`);
  }
  await prisma.siteSettings.create({
    data: {
      id: 1,
      supervisorPhone: content?.settings?.supervisorPhone ?? DEFAULT_PHONE,
      aboutText: content?.settings?.aboutText ?? "",
    },
  });
}

/** ينشئ حساب المدير من OWNER_USERNAME و OWNER_PASSWORD إن لم يوجد مدير بعد. */
async function createOwnerFromEnv() {
  const username = process.env.OWNER_USERNAME;
  const password = process.env.OWNER_PASSWORD;
  if (!username || !password) return;
  if (await prisma.admin.findFirst({ where: { role: ROLE_OWNER } })) return;

  const parsedName = usernameSchema.safeParse(username);
  const parsedPassword = passwordSchema.safeParse(password);
  if (!parsedName.success || !parsedPassword.success) {
    console.error(
      "OWNER_USERNAME / OWNER_PASSWORD rejected: username 3-32 characters without spaces, password at least 10 characters."
    );
    return;
  }
  if (await prisma.admin.findUnique({ where: { username: parsedName.data } })) {
    console.error(`OWNER_USERNAME "${parsedName.data}" is already used by another account; owner not created.`);
    return;
  }
  await prisma.admin.create({
    data: {
      username: parsedName.data,
      passwordHash: await hashPassword(parsedPassword.data),
      role: ROLE_OWNER,
    },
  });
  console.log(`Owner account "${parsedName.data}" created. Remove OWNER_PASSWORD from the environment now.`);
}

/** يُشغَّل قبل استقبال الطلبات. كل خطوة فيه تُنفَّذ مرة واحدة ولا تغيّر بيانات موجودة. */
export async function bootstrap() {
  fs.mkdirSync(uploadsDir, { recursive: true });
  copyShippedCovers();
  await importContentOnce();
  await createOwnerFromEnv();
  if ((await prisma.admin.count()) === 0) {
    console.warn("No admin account yet. Run `npm run admin:owner`, or set OWNER_USERNAME and OWNER_PASSWORD.");
  }
}
