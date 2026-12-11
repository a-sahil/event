import { prisma } from "@/lib/prisma";
import { handle } from "@/lib/http";
import { requireOwnedEvent } from "@/lib/auth";
import { loadFormFields } from "@/lib/form-fields";
import { answerFor, buildWhere, parseFilters } from "@/lib/participants";
import { toCsv } from "@/lib/csv";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const { event } = await requireOwnedEvent(id); // 401 / 404 for anyone but the owner
  const filters = parseFilters(Object.fromEntries(new URL(req.url).searchParams));

  const [fields, regs] = await Promise.all([
    loadFormFields(event.id),
    prisma.registration.findMany({
      where: buildWhere(event.id, filters),
      orderBy: { createdAt: "asc" },
      include: { ticket: { select: { name: true } } },
      take: 50_000, // safety cap; see "known issues"
    }),
  ]);

  const rows: unknown[][] = [
    ["Registration ID", "Registered at (UTC)", "Ticket", ...fields.map((f) => f.label)],
    ...regs.map((r) => [r.code, r.createdAt.toISOString(), r.ticket.name, ...fields.map((f) => answerFor(f, r))]),
  ];

  const filename = `${event.slug}-participants-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
});