import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/** نص «عن السلسلة»: الفقرات بينها سطر فارغ */
const SERIES_ABOUT = [
  "الحمدُ لله ربِّ العالمين، وأفضلُ الصَّلاة وأتمُّ التَّسليمِ على سيِّدِنا محمَّدٍ حبيبِ ربِّ العالمين وبعد:",
  "",
  "– فهذه السِّلسلةُ التي هي بعنوان:",
  "(سلسلة زِدني علمًا وخُلُقًا)",
  "تتخصَّصُ بالمستويات الأولى من كلِّ علمٍ من العلوم الشرعيَّةِ والعربيَّة، تهدفُ لبناء شخصيَّةِ الطَّالبِ بأسلوبٍ سهلٍ مبسَّطٍ وعلميٍّ متكامِلٍ، تعتمدُ على توضيح الفكرةِ بالألوانِ المناسبةِ والعباراتِ الهادفة والصُّورِ المعبِّرة.",
  "",
  "– وقد قامَتْ لجنةٌ متخصِّصةٌ من أهلِ الخِبرةِ بصياغةِ وتأليفِ كلِّ كتابٍ من كُتُبِ السِّلسلة بدقَّةٍ وإتقانٍ.",
  "",
  "– سائلين المولى سُبحانه الإخلاصَ والقَبولَ، وأن يجزيَ خيرًا كلَّ من ساهم في تأليف كُتُبِ السِّلسلة ونشرِها.",
].join("\n");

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
