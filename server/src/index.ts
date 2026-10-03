import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { publicRouter } from "./routes/public.js";
import { adminRouter } from "./routes/admin.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT ?? 4000);
const isProd = process.env.NODE_ENV === "production";
const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";
const clientDist = path.resolve(__dirname, "../../client/dist");

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(
  cors({
    origin: isProd ? true : clientOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

app.use(
  "/api/admin/login",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { error: "محاولات كثيرة، حاول لاحقًا" },
  })
);

app.use("/uploads", express.static(path.resolve("uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "zidni-series-api" });
});

app.use("/api", publicRouter);
app.use("/api/admin", adminRouter);

if (isProd && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
      next();
      return;
    }
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message || "خطأ في الخادم" });
});

app.listen(port, () => {
  const mode = isProd ? "production" : "development";
  console.log(`Server (${mode}) http://localhost:${port}`);
});
