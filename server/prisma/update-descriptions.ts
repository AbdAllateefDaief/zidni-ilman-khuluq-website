import { PrismaClient } from "@prisma/client";
import { bookDescriptions } from "./book-descriptions";

const prisma = new PrismaClient();

/** يحدّث حقل الوصف فقط لكل كتاب حسب sortOrder، دون المساس ببقية الحقول. */
async function main() {
  for (const [order, description] of Object.entries(bookDescriptions)) {
    const sortOrder = Number(order);
    const { count } = await prisma.book.updateMany({ where: { sortOrder }, data: { description } });
    console.log(`sortOrder ${sortOrder}: ${count} updated`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
