import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import QRCode from "qrcode";
import type { Event } from "@prisma/client";
import { formatEventDate, normalizePageConfig } from "./page-config";


function safe(s: string, font: PDFFont) {
  return [...s.replace(/\s+/g, " ").trim()]
    .map((ch) => {
      try { font.widthOfTextAtSize(ch, 10); return ch; } catch { return "?"; }
    })
    .join("");
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number, maxLines: number) {
  const lines: string[] = [];
  let cur = "";
  for (const w of safe(text, font).split(" ")) {
    const next = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) { cur = next; continue; }
    if (cur) lines.push(cur);
    cur = w;
    while (cur.length > 1 && font.widthOfTextAtSize(cur, size) > maxWidth) cur = cur.slice(0, -1);
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -3) + "...";
  }
  return lines;
}

export async function buildTicketPdf(t: {
  code: string; attendee: string; ticketName: string; event: Event;
}): Promise<Uint8Array> {
  const W = 600, H = 270;
  const e = t.event;
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([W, H]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const n = parseInt(normalizePageConfig(e.pageConfig, e).theme.primary.slice(1), 16);
  const accent = rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  const gray = rgb(0.45, 0.47, 0.51);
  const ink = rgb(0.07, 0.09, 0.15);

  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(1, 1, 1) });
  page.drawRectangle({ x: 0, y: 0, width: 12, height: H, color: accent });


  page.drawText("EVENT TICKET", { x: 36, y: H - 34, size: 9, font: bold, color: accent });
  let y = H - 62;
  for (const line of wrap(e.name, bold, 20, 360, 2)) {
    page.drawText(line, { x: 36, y, size: 20, font: bold, color: ink });
    y -= 24;
  }
  y -= 12;

  const cell = (label: string, value: string, x: number, yy: number, width: number) => {
    page.drawText(label.toUpperCase(), { x, y: yy, size: 8, font: bold, color: gray });
    wrap(value || "-", regular, 12, width, 1).forEach((l) =>
      page.drawText(l, { x, y: yy - 14, size: 12, font: regular, color: ink })
    );
  };

  const date = formatEventDate(e.date.toISOString().slice(0, 10));
  const venue = e.mode === "ONLINE" ? "Online event (link in your confirmation email)" : (e.venue ?? "");
  cell("Date", date, 36, y, 180);
  cell("Time", `${e.startTime} - ${e.endTime}`, 230, y, 170);
  y -= 38;
  cell(e.mode === "ONLINE" ? "Mode" : "Venue", venue, 36, y, 364);
  y -= 38;
  cell("Attendee", t.attendee, 36, y, 180);
  cell("Ticket", t.ticketName, 230, y, 170);

  page.drawText(safe(`Organized by ${e.organizerName}`, regular), { x: 36, y: 20, size: 8, font: regular, color: gray });

  page.drawLine({ start: { x: 420, y: 20 }, end: { x: 420, y: H - 20 }, thickness: 1, color: rgb(0.8, 0.8, 0.8), dashArray: [4, 4] });


  const png = await QRCode.toBuffer(t.code, { type: "png", margin: 1, width: 400, errorCorrectionLevel: "M" });
  const qr = await pdf.embedPng(png);
  page.drawImage(qr, { x: 440, y: 100, width: 140, height: 140 });
  const codeW = bold.widthOfTextAtSize(t.code, 11);
  page.drawText(t.code, { x: 420 + (180 - codeW) / 2, y: 78, size: 11, font: bold, color: ink });
  const cap = "Scan at check-in";
  page.drawText(cap, { x: 420 + (180 - regular.widthOfTextAtSize(cap, 8)) / 2, y: 62, size: 8, font: regular, color: gray });

  return pdf.save();
}