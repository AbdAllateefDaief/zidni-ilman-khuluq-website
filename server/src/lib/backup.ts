import fs from "fs";
import path from "path";
import { prisma } from "./prisma.js";

const KEEP = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

/** نسخة متماسكة من قاعدة البيانات في ملف اليوم، مع الإبقاء على آخر 14 نسخة. */
async function backupOnce(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `zidni-${new Date().toISOString().slice(0, 10)}.db`);
  if (!fs.existsSync(file)) {
    await prisma.$executeRawUnsafe(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
    console.log(`Database backup written: ${file}`);
  }
  const old = fs
    .readdirSync(dir)
    .filter((name) => /^zidni-\d{4}-\d{2}-\d{2}\.db$/.test(name))
    .sort()
    .slice(0, -KEEP);
  for (const name of old) fs.rmSync(path.join(dir, name), { force: true });
}

/** نسخ احتياطي يومي تلقائي عند ضبط BACKUP_DIR (يضبطه DATA_DIR تلقائيًا). */
export function scheduleBackups() {
  const dir = process.env.BACKUP_DIR;
  if (!dir) return;
  const run = () => backupOnce(path.resolve(dir)).catch((err) => console.error("Backup failed:", err));
  void run();
  setInterval(run, DAY_MS).unref();
}
