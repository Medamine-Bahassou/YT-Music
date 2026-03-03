# ---------- 1. Install dependencies ----------
FROM oven/bun:1.1.30 AS deps
WORKDIR /app

# Install dependencies separately for better layer caching
COPY package.json bun.lockb* ./
RUN bun install --frozen-lockfile

# ---------- 2. Build the app ----------
FROM oven/bun:1.1.30 AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma client
RUN bunx prisma generate

# Build Next.js (creates .next/standalone)
RUN bun run build

# ---------- 3. Production image ----------
FROM oven/bun:1.1.30 AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy standalone output only (small image)
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000

CMD ["bun", "server.js"]
