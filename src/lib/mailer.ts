import nodemailer from "nodemailer";
import { escapeHtml } from "./sanitize";
import { appUrl } from "./utils";

type SendInput = { to: string; subject: string; html: string; text: string };

export async function sendMail(input: SendInput) {
  const host = process.env.SMTP_HOST;
  if (!host) {
    // on the live site a missing mail setting must fail loudly, not pretend the email was sent
    if (process.env.NODE_ENV === "production") throw new Error("Email is not configured: set SMTP_HOST, SMTP_USER, SMTP_PASS and EMAIL_FROM");
    console.log("\n[mail:dev] To:", input.to);
    console.log("[mail:dev] Subject:", input.subject);
    console.log("[mail:dev] Body:\n", input.text, "\n");
    return { delivered: false, logged: true };
  }
  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || "Town Port <no-reply@localhost>",
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
  });
  return { delivered: true, logged: false };
}

function layout(title: string, body: string) {
  return `<div style="font-family:Inter,Arial,sans-serif;background:#f8fafc;padding:24px">
    <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #e2e8f0">
      <p style="color:#e8620c;font-weight:700;letter-spacing:.04em">TOWN PORT</p>
      <h1 style="color:#0f172a;font-size:22px">${escapeHtml(title)}</h1>
      <div style="color:#334155;font-size:15px;line-height:1.6">${body}</div>
    </div>
  </div>`;
}

export async function sendLinkEmail(to: string, name: string, kind: "verify" | "signup" | "reset" | "admin-reset" | "invite", token: string) {
  const safeName = escapeHtml(name);
  const path =
    kind === "verify"
      ? `/verify-email?token=${token}`
      : kind === "signup"
        ? `/set-password?token=${token}`
        : kind === "reset"
        ? `/reset-password?token=${token}`
        : `/admin/reset-password?token=${token}`;
  const link = `${appUrl()}${path}`;
  const titles = {
    verify: "Verify your email",
    signup: "Confirm your email and create your password",
    reset: "Reset your password",
    "admin-reset": "Reset your admin password",
    invite: "Set your admin password",
  };
  const text = `Hello ${name},\n\n${titles[kind]}: ${link}\n\nIf you did not request this, you can ignore this email.`;
  const html = layout(
    titles[kind],
    `<p>Hello ${safeName},</p>${kind === "signup" ? "<p>Thanks for joining Town Port. Tap the button to confirm this email address, then choose your password. The link works for 24 hours.</p>" : ""}<p><a href="${escapeHtml(link)}" style="display:inline-block;background:#2a45b8;color:#fff;text-decoration:none;padding:12px 18px;border-radius:999px">${kind === "signup" ? "Confirm email and create password" : "Continue"}</a></p><p style="word-break:break-all">${escapeHtml(link)}</p>`,
  );
  return sendMail({ to, subject: titles[kind], html, text });
}

export async function sendPlainEmail(to: string, subject: string, paragraphs: string[]) {
  const html = layout(
    subject,
    paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join(""),
  );
  const text = paragraphs.join("\n\n");
  return sendMail({ to, subject, html, text });
}
