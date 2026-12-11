import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  const event = await prisma.event.findUniqueOrThrow({
    where: { slug: "techfest-2027" },
    include: { tickets: true },
  });

  const [a, b] = [
    event.tickets[0],
    event.tickets[1] ?? event.tickets[0],
  ];

  if (!a || !b) {
    throw new Error("No ticket categories found for this event");
  }

  for (let i = 1; i <= 45; i++) {
    await prisma.registration.create({
      data: {
        code: `BULK-${String(i).padStart(3, "0")}`,
        eventId: event.id,
        ticketCategoryId: i % 2 ? a.id : b.id,
        name:
          i === 7
            ? '=HYPERLINK("http://evil.test","click")'
            : `Bulk User ${i}`,
        email: `bulk${i}@test.com`,
        phone: i % 3 ? `+91 98765 ${String(10000 + i)}` : null,
        answers: {},
        createdAt: new Date(Date.now() - i * 3_600_000 * 7),
      },
    });
  }

  console.log("Successfully seeded 45 registrations.");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });