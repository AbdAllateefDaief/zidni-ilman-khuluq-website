import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SERIES_ABOUT =
  "تتخصَّصُ بالمستويات الأولى من كلِّ علمٍ من العلوم الشرعيَّةِ والعربيَّة، تهدفُ لبناء شخصيَّةِ الطَّالبِ بأسلوبٍ سهلٍ مبسَّطٍ وعلميٍّ متكامِلٍ. وقد قامَتْ لجانٌ مُتخصِّصةٌ من أهلِ الخبرةِ بصياغةِ وتأليفِ كلِّ كتابٍ من كُتُبِ السِّلسلةِ بدقَّةٍ وإتقانٍ.";

async function main() {
  const username = process.env.ADMIN_USERNAME ?? "admin";
  const password = process.env.ADMIN_PASSWORD ?? "ZidniAdmin2026!";
  const hash = await bcrypt.hash(password, 12);

  await prisma.admin.upsert({
    where: { username },
    // لا نعيد كلمة مرور حساب موجود إلى القيمة الافتراضية عند إعادة التشغيل
    update: {},
    create: { username, passwordHash: hash },
  });

  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {
      supervisorPhone: "+963968346818",
      aboutText: SERIES_ABOUT,
    },
    create: {
      id: 1,
      supervisorPhone: "+963968346818",
      aboutText: SERIES_ABOUT,
    },
  });

  const count = await prisma.book.count();
  if (count === 0) {
    const placeholders = Array.from({ length: 9 }, (_, i) => ({
      title: `كتاب السلسلة ${i + 1}`,
      slug: `book-${i + 1}-placeholder`,
      description:
        "سيُستبدَل هذا الوصف عند رفع تفاصيل الكتاب من لوحة الإدارة. أرسل أغلفة الواجهة والظهر لتحديث العرض.",
      sortOrder: i + 1,
      published: false,
    }));
    await prisma.book.createMany({ data: placeholders });
  }

  console.log("Seed complete. Admin:", username);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
