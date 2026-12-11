import { prisma } from "@/lib/prisma";
import { handle, HttpError } from "@/lib/http";
import { buildTicketPdf } from "@/lib/ticket";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ code: string }> };

export const GET = handle(async (_req: Request, { params }: Ctx) => {
  const { code } = await params;
  const reg = await prisma.registration.findUnique({ where: { code }, include: { event: true, ticket: true } });
  if (!reg || reg.event.isTakenDown) throw new HttpError(404, "Ticket not found");
  if (reg.event.status === "CANCELLED") throw new HttpError(410, "This event has been cancelled");

  const pdf = await buildTicketPdf({ code: reg.code, attendee: reg.name, ticketName: reg.ticket.name, event: reg.event });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="ticket-${reg.code}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
});