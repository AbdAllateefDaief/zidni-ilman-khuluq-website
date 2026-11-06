import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hashPassword, passwordSchema, ROLE_OWNER, usernameSchema } from "../src/lib/adminAccounts.js";

/**
 * ينشئ حساب مدير المشرفين أو يعيد ضبطه (عند نسيان كلمة المرور).
 * يعمل من جهاز الموقع فقط، وكلمة المرور لا تظهر أثناء الكتابة.
 */

const prisma = new PrismaClient();

/** مدخلات ممرَّرة عبر أنبوب (للاختبار) تُقرأ سطرًا سطرًا */
let pipedLines: string[] | null = null;

async function readPiped(): Promise<string> {
  if (!pipedLines) {
    let input = "";
    process.stdin.setEncoding("utf8");
    for await (const chunk of process.stdin) input += chunk;
    pipedLines = input.split(/\r?\n/);
  }
  return pipedLines.shift() ?? "";
}

function readFromTerminal(hidden: boolean): Promise<string> {
  return new Promise((resolve) => {
    let value = "";
    const stdin = process.stdin;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    const finish = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", onData);
      process.stdout.write("\n");
      resolve(value);
    };

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          finish();
          return;
        }
        if (char === "\u0003") {
          stdin.setRawMode(false);
          process.stdout.write("\nCancelled.\n");
          process.exit(130);
        }
        if (char === "\u007f" || char === "\b") {
          if (value) {
            value = [...value].slice(0, -1).join("");
            if (!hidden) process.stdout.write("\b \b");
          }
        } else if (char >= " ") {
          value += char;
          if (!hidden) process.stdout.write(char);
        }
      }
    };

    stdin.on("data", onData);
  });
}

async function ask(prompt: string, hidden = false): Promise<string> {
  process.stdout.write(prompt);
  if (!process.stdin.isTTY) {
    const line = await readPiped();
    process.stdout.write("\n");
    return line;
  }
  return readFromTerminal(hidden);
}

async function askUsername(): Promise<string> {
  for (;;) {
    const parsed = usernameSchema.safeParse(await ask("Username: "));
    if (parsed.success) return parsed.data;
    console.log("Use 3-32 letters or digits, without spaces.");
    if (!process.stdin.isTTY) throw new Error("Invalid username");
  }
}

async function askPassword(): Promise<string> {
  for (;;) {
    const parsed = passwordSchema.safeParse(await ask("Password (hidden, at least 10 characters): ", true));
    if (!parsed.success) {
      console.log("Password must be 10-72 characters long.");
      if (!process.stdin.isTTY) throw new Error("Invalid password");
      continue;
    }
    const again = await ask("Repeat password: ", true);
    if (again === parsed.data) return parsed.data;
    console.log("Passwords do not match, try again.");
    if (!process.stdin.isTTY) throw new Error("Passwords do not match");
  }
}

async function main() {
  const existingOwner = await prisma.admin.findFirst({ where: { role: ROLE_OWNER } });
  console.log(
    existingOwner
      ? `\nAn owner account exists ("${existingOwner.username}"). This will replace its username and password.\n`
      : "\nCreate the owner account for the admin panel.\n"
  );

  const username = await askUsername();
  const password = await askPassword();
  const passwordHash = await hashPassword(password);

  const taken = await prisma.admin.findUnique({ where: { username } });
  if (taken && taken.id !== existingOwner?.id) {
    if (existingOwner) {
      throw new Error(`Username "${username}" belongs to another admin. Choose a different one.`);
    }
    // لا يوجد مدير بعد: نرقّي الحساب الموجود بالاسم نفسه
    await prisma.admin.update({
      where: { id: taken.id },
      data: { role: ROLE_OWNER, active: true, passwordHash, tokenVersion: { increment: 1 } },
    });
  } else if (existingOwner) {
    await prisma.admin.update({
      where: { id: existingOwner.id },
      data: { username, active: true, passwordHash, tokenVersion: { increment: 1 } },
    });
  } else {
    await prisma.admin.create({ data: { username, passwordHash, role: ROLE_OWNER } });
  }

  console.log(`\nDone. Sign in as "${username}" at /admin/login`);
}

main()
  .catch((err: Error) => {
    console.error(`\nFailed: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
