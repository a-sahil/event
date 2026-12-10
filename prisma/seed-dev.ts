import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const org = await prisma.organization.findUnique({ where: { email: "club@test.com" } });
  if (!org) throw new Error("Sign up as club@test.com first");

  const day = (n: number) => new Date(Date.now() + n * 86400000);
  const base = {
    orgId: org.id, description: "Demo event", category: "Tech", startTime: "10:00",
    endTime: "16:00", mode: "OFFLINE" as const, venue: "Gurugram", organizerName: org.name,
    contactEmail: org.email, pageConfig: {},
  };

  const live = await prisma.event.create({
    data: { ...base, name: "TechFest 2027", slug: "techfest-2027", date: day(20), status: "PUBLISHED" },
  });
  await prisma.event.create({
    data: { ...base, name: "Hack Night", slug: "hack-night", date: day(5), status: "DRAFT" },
  });
  await prisma.event.create({
    data: { ...base, name: "Winter Meetup", slug: "winter-meetup", date: day(-10), status: "PUBLISHED" },
  });

  const ticket = await prisma.ticketCategory.create({
    data: { eventId: live.id, name: "General", quantity: 100 },
  });
  for (let i = 1; i <= 3; i++) {
    await prisma.registration.create({
      data: {
        code: `DEMO-${i}`, eventId: live.id, ticketCategoryId: ticket.id,
        name: `Student ${i}`, email: `s${i}@test.com`, answers: {},
      },
    });
  }
}
main().finally(() => prisma.$disconnect());