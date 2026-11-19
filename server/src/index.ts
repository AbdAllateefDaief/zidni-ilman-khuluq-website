import "dotenv/config";
import express from "express";
import compression from "compression";
import cors from "cors";
import helmet from "helmet";
import multer from "multer";
import rateLimit from "express-rate-limit";
import fs from "fs";
import path from "path";
import { Prisma } from "@prisma/client";
import { bootstrap } from "./bootstrap.js";
import { scheduleBackups } from "./lib/backup.js";
import { clientDist, uploadsDir } from "./lib/paths.js";
import { prisma } from "./lib/prisma.js";
import { resizedImages } from "./lib/resizedImages.js";
import { publicRouter } from "./routes/public.js";
import { adminRouter, UploadRejectedError } from "./routes/admin.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const isProd = process.env.NODE_ENV === "production";
const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

const jwtSecret = process.env.JWT_SECRET ?? "";
if (isProd && (jwtSecret.length < 32 || jwtSecret.startsWith("change-this"))) {
  console.error("JWT_SECRET must be a private random value of at least 32 characters.");
  process.exit(1);
}

// خلف نفق أو وكيل، حتى يحسب محدِّد المحاولات عنوان الزائر الحقيقي
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY));
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        "style-src": ["'self'", "'unsafe-inline'"],
        "img-src": ["'self'", "data:", "blob:"],
        // المعاينة عبر الشبكة المحلية تعمل على http
        "upgrade-insecure-requests": null,
      },
    },
  })
);
app.use(compression());
app.use(cors({ origin: clientOrigin }));
app.use(express.json({ limit: "1mb" }));

app.use(
  "/api/admin/login",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    skipSuccessfulRequests: true,
    message: { error: "محاولات كثيرة، حاول لاحقًا" },
  })
);

// أسماء الملفات المرفوعة فريدة، فلا يتغيّر محتوى رابط بعد نشره
app.use("/uploads", resizedImages, express.static(uploadsDir, { maxAge: "30d", immutable: true }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "zidni-series-api" });
});

app.use("/api", publicRouter);
// ردود لوحة الإدارة لا تُحفظ في المتصفح ولا في أي وسيط
app.use("/api/admin", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
app.use("/api/admin", adminRouter);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "المسار غير موجود" });
});

if (isProd && fs.existsSync(clientDist)) {
  app.use(
    "/assets",
    express.static(path.join(clientDist, "assets"), { immutable: true, maxAge: "1y" })
  );
  // ملف بناء قديم أو مفقود يُرد عليه بـ 404 لا بصفحة الموقع
  app.use("/assets", (_req, res) => {
    res.status(404).end();
  });
  app.use(
    express.static(clientDist, {
      index: false,
      maxAge: "1d",
      // صور الهوية (الشعار والبانر) نادرًا ما تتغير، فتُحفظ في المتصفح شهرًا
      setHeaders: (res, file) => {
        if (/\.(webp|png|jpe?g|svg|ico)$/i.test(file)) res.setHeader("Cache-Control", "public, max-age=2592000");
      },
    })
  );
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/uploads")) {
      next();
      return;
    }
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

function describeError(err: unknown): { status: number; message: string } | null {
  if (err instanceof UploadRejectedError) return { status: 400, message: err.message };
  if (err instanceof multer.MulterError) {
    return err.code === "LIMIT_FILE_SIZE"
      ? { status: 413, message: "حجم الصورة أكبر من 8 ميغابايت" }
      : { status: 400, message: "تعذّر رفع الملف" };
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") return { status: 404, message: "العنصر غير موجود" };
    if (err.code === "P2002") return { status: 409, message: "يوجد كتاب بالرابط نفسه" };
  }
  const status = (err as { status?: number }).status;
  if (status && status >= 400 && status < 500) return { status, message: "طلب غير صالح" };
  return null;
}

app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const known = describeError(err);
  if (known) {
    res.status(known.status).json({ error: known.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: "حدث خطأ في الخادم" });
});

await bootstrap();

const server = app.listen(port, () => {
  const mode = isProd ? "production" : "development";
  console.log(`Server (${mode}) http://localhost:${port}`);
  scheduleBackups();
});

// الاستضافة ترسل SIGTERM عند كل نشر: ننهي الطلبات الجارية ونغلق قاعدة البيانات بهدوء
function shutdown() {
  server.close(() => {
    void prisma.$disconnect().finally(() => process.exit(0));
  });
  setTimeout(() => process.exit(0), 8000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
