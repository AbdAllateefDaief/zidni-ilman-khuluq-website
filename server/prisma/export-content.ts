import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";

/**
 * يحفظ محتوى الموقع الحالي (الكتب والإعدادات) في prisma/content.json.
 * الخادم يستورد هذا الملف تلقائيًا عند أول تشغيل على قاعدة بيانات فارغة،
 * فشغّل `npm run content:export` بعد أي تعديل تريد أن ينتقل إلى استضافة جديدة.
 * لا يتضمن حسابات المشرفين ولا كلمات المرور.
 */
const prisma = new PrismaClient();
const here = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  const books = await prisma.book.findMany({ orderBy: { sortOrder: "asc" } });

  const content = {
    settings: settings
      ? { supervisorPhone: settings.supervisorPhone, aboutText: settings.aboutText }
      : null,
    books: books.map((b) => ({
      title: b.title,
      slug: b.slug,
      description: b.description,
      sortOrder: b.sortOrder,
      coverFront: b.coverFront,
      coverBack: b.coverBack,
      appUrl: b.appUrl,
      appType: b.appType,
      pdfUrl: b.pdfUrl,
      pdfType: b.pdfType,
      published: b.published,
    })),
  };

  fs.writeFileSync(path.join(here, "content.json"), JSON.stringify(content, null, 2) + "\n");
  console.log(`Exported ${content.books.length} books to prisma/content.json`);

  // الأغلفة خارج uploads/books ليست ضمن git، فلن تصل إلى استضافة جديدة مع الكود
  const outside = books
    .flatMap((b) => [b.coverFront, b.coverBack])
    .filter((cover): cover is string => typeof cover === "string" && !cover.startsWith("/uploads/books/"));
  if (outside.length > 0) {
    console.warn("Covers not tracked in git (copy them to server/uploads/books or to the host):");
    for (const cover of outside) console.warn("  " + cover);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
