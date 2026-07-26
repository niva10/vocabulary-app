import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * A single, shared PrismaClient for the whole app.
 *
 * Next.js hot-reloads modules on every save in development. Without the
 * `globalThis` cache below we would construct a new PrismaClient — and a new
 * connection pool — on every reload, and exhaust Neon's connection limit within
 * minutes. In production the module is evaluated once per server instance, so
 * we deliberately do *not* leak onto `globalThis` there.
 */
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
