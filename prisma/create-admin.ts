import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12)
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters)");

  const existing = await prisma.organization.findUnique({ where: { email } });
  if (existing && existing.role !== "ADMIN")
    throw new Error("That email belongs to an organization account. Use a different email.");

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.organization.upsert({
    where: { email },
    update: { passwordHash, isActive: true },
    create: { name: "Platform Admin", email, phone: "0000000000", passwordHash, role: "ADMIN" },
  });
  console.log(`Admin ready: ${email}`);
}
main().finally(() => prisma.$disconnect());