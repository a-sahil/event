import nodemailer from "nodemailer";
import type { Event } from "@prisma/client";
import { formatEventDate } from "./page-config";
import { buildTicketPdf } from "./ticket";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT ?? 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export async function sendConfirmationEmail(p: {
  to: string;
  name: string;
  code: string;
  ticketName: string;
  event: Event;
}) {
  const { event: e } = p;

  const when = `${formatEventDate(e.date.toISOString().slice(0, 10))}, ${e.startTime} – ${e.endTime}`;

  const where =
    e.mode === "ONLINE"
      ? `Online. Join here: ${e.venue ?? ""}`
      : (e.venue ?? "");

  const link = `${process.env.APP_URL}/event/${e.slug}/registered/${p.code}`;

  const ticketLink = `${process.env.APP_URL}/api/public/registrations/${p.code}/ticket`;

  const text = [
    `Hi ${p.name},`,
    "",
    `You're registered for ${e.name}.`,
    "",
    `Registration ID: ${p.code}`,
    `Ticket: ${p.ticketName}`,
    `When: ${when}`,
    `Where: ${where}`,
    "",
    `Your registration page: ${link}`,
    `Download your ticket (PDF): ${ticketLink}`,
  ].join("\n");

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#111827">
    <h2>You're registered 🎉</h2>

    <p>Hi ${esc(p.name)}, you're confirmed for <strong>${esc(e.name)}</strong>.</p>

    <div style="border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:16px 0">
      <p style="margin:0 0 4px;color:#6b7280;font-size:13px">Registration ID</p>

      <p style="margin:0 0 12px;font-size:22px;font-weight:bold;letter-spacing:1px">${esc(p.code)}</p>

      <p style="margin:4px 0"><strong>Ticket:</strong> ${esc(p.ticketName)}</p>
      <p style="margin:4px 0"><strong>When:</strong> ${esc(when)}</p>
      <p style="margin:4px 0"><strong>Where:</strong> ${esc(where)}</p>
    </div>

    <p><a href="${esc(link)}">View your registration</a></p>

    <p><a href="${esc(ticketLink)}">Download your ticket (PDF)</a></p>

    <p style="color:#6b7280;font-size:13px">
      Questions? Contact ${esc(e.organizerName)} at ${esc(e.contactEmail)}.
    </p>
  </div>`;

  // Send the confirmation email even if PDF generation fails.
  const attachments: {
    filename: string;
    content: Buffer;
    contentType: string;
  }[] = [];

  try {
    const pdf = await buildTicketPdf({
      code: p.code,
      attendee: p.name,
      ticketName: p.ticketName,
      event: e,
    });

    attachments.push({
      filename: `ticket-${p.code}.pdf`,
      content: Buffer.from(pdf),
      contentType: "application/pdf",
    });
  } catch (err) {
    console.error("Ticket PDF failed", err);
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: p.to,
    replyTo: e.contactEmail,
    subject: `You're registered: ${e.name}`,
    text,
    html,
    attachments,
  });
}