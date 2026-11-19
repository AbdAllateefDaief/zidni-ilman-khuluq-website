# موقع سلسلة زدني علمًا وخلقًا: صورة واحدة فيها الواجهة والخادم.
# البيانات (قاعدة البيانات والصور والنسخ الاحتياطية) في /data، فاربطه بقرص دائم.

FROM node:22-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY client/package.json client/package-lock.json client/
COPY server/package.json server/package-lock.json server/
COPY server/prisma/schema.prisma server/prisma/
RUN npm ci --prefix client && npm ci --prefix server

COPY client client
COPY server server
RUN npm run build --prefix client \
  && npm run build --prefix server \
  && npm prune --omit=dev --prefix server \
  && cd server && npx prisma generate

FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production \
    PORT=8080 \
    DATA_DIR=/data \
    TRUST_PROXY=1
WORKDIR /app

COPY --from=build /app/client/dist client/dist
COPY --from=build /app/server/package.json server/package.json
COPY --from=build /app/server/node_modules server/node_modules
COPY --from=build /app/server/dist server/dist
COPY --from=build /app/server/scripts server/scripts
COPY --from=build /app/server/prisma server/prisma
COPY --from=build /app/server/uploads/books server/uploads/books

EXPOSE 8080
CMD ["node", "server/scripts/start.mjs"]
