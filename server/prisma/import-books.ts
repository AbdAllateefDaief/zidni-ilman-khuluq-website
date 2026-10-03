import { PrismaClient } from "@prisma/client";
import { bookDescriptions } from "./book-descriptions";

const prisma = new PrismaClient();

const books = [
  {
    sortOrder: 1,
    slug: "al-tamheed-arabic-reading-1",
    title: "التمهيد للقراءة العربية — المستوى الأول",
  },
  {
    sortOrder: 2,
    slug: "al-tamheed-arabic-writing-1",
    title: "التمهيد لتعليم الكتابة العربية — المستوى الأول",
  },
  {
    sortOrder: 3,
    slug: "al-tamheed-arabic-writing-2",
    title: "التمهيد لتعليم الكتابة العربية — المستوى الثاني",
  },
  {
    sortOrder: 4,
    slug: "tafsir-quran-vocabulary-29-30",
    title: "تفسير لبعض مفردات القرآن الكريم — الجزآن 29 و30",
  },
  {
    sortOrder: 5,
    slug: "hadith-adhkar-selections",
    title: "مختارات من الأحاديث والأذكار النبوية",
  },
  {
    sortOrder: 6,
    slug: "juz-amma-beginners",
    title: "جزء عم — وبهامشه إرشاد المبتدئين",
  },
  {
    sortOrder: 7,
    slug: "tell-me-about-faith",
    title: "أخبرني عن الإيمان — من السنة والقرآن",
  },
  {
    sortOrder: 8,
    slug: "summary-tamheed-reading",
    title: "مختصر التمهيد للقراءة العربية",
  },
  {
    sortOrder: 9,
    slug: "al-tamheed-quran-recitation",
    title: "التمهيد لتلاوة القرآن المجيد",
  },
];

async function main() {
  await prisma.book.deleteMany({});

  for (const book of books) {
    await prisma.book.create({
      data: {
        ...book,
        description: bookDescriptions[book.sortOrder],
        coverFront: `/uploads/books/book-${book.sortOrder}-front.jpg`,
        coverBack: `/uploads/books/book-${book.sortOrder}-back.jpg`,
        published: true,
        googlePlayUrl: null,
      },
    });
  }

  console.log(`Imported ${books.length} books with covers.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
