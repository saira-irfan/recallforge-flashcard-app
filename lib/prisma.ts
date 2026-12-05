import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

// MongoDB ids are 24-char hex ObjectIds; anything else is not a valid id.
export function isObjectId(value: string) {
  return /^[a-f0-9]{24}$/i.test(value);
}

// Match a deck by ObjectId or by slug without sending an invalid ObjectId to MongoDB.
export function idOrSlug(value: string) {
  return isObjectId(value) ? { OR: [{ id: value }, { slug: value }] } : { slug: value };
}
