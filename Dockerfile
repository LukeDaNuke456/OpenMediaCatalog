# syntax=docker/dockerfile:1

# ---- deps: install all packages (native better-sqlite3 build) ----
FROM node:24-alpine AS deps
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npm ci

# ---- build: generate Prisma client and bundle the app ----
FROM deps AS build
COPY . .
RUN npx prisma generate && npm run build

# ---- prod-deps: runtime packages only ----
FROM deps AS prod-deps
RUN npm prune --omit=dev --ignore-scripts

# ---- runtime ----
FROM node:24-alpine
ENV NODE_ENV=production \
    DATA_DIR=/data \
    PORT=3000
WORKDIR /app

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY package.json prisma.config.ts ./
COPY prisma ./prisma
COPY docker-entrypoint.sh ./

# Runs as root so it can write to host folders such as /DATA/AppData on ZimaOS.
RUN mkdir -p /data
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1
ENTRYPOINT ["./docker-entrypoint.sh"]
