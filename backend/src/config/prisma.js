import { PrismaClient } from "@prisma/client";

// Reuse the client across hot reloads (dev) and warm serverless invocations (Vercel).
const globalForPrisma = globalThis;
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// Helper to safely serialize BigInt fields from Prisma.
export function serializeBigInt(obj) {
  return JSON.parse(
    JSON.stringify(obj, (_key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
}

export default prisma;
