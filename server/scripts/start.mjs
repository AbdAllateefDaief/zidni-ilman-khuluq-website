// نقطة تشغيل الإنتاج: تجهّز مسارات البيانات، تحدّث جداول قاعدة البيانات، ثم تشغّل الخادم.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(serverRoot);
process.env.NODE_ENV ??= "production";
process.env.PRISMA_HIDE_UPDATE_MESSAGE ??= "1";

// DATA_DIR: مجلد واحد دائم (قرص الاستضافة) لقاعدة البيانات والصور والنسخ الاحتياطية
if (process.env.DATA_DIR) {
  const dataDir = path.resolve(process.env.DATA_DIR);
  fs.mkdirSync(dataDir, { recursive: true });
  process.env.DATABASE_URL ??= `file:${path.join(dataDir, "zidni.db").replace(/\\/g, "/")}`;
  process.env.UPLOADS_DIR ??= path.join(dataDir, "uploads");
  process.env.BACKUP_DIR ??= path.join(dataDir, "backups");
}

// يضيف الجداول والأعمدة الجديدة فقط؛ أي تغيير يحذف بيانات يوقف التشغيل بدل تنفيذه
const prismaCli = path.join(serverRoot, "node_modules", "prisma", "build", "index.js");
const push = spawnSync(process.execPath, [prismaCli, "db", "push", "--skip-generate"], { stdio: "inherit" });
if (push.status !== 0) {
  console.error("Database schema update failed; the server was not started.");
  process.exit(push.status ?? 1);
}

await import("../dist/index.js");
