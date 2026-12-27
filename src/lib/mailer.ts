import nodemailer from "nodemailer";
import { escapeHtml } from "./sanitize";
import { appUrl } from "./utils";

type SendInput = { to: string; subject: string; html: string; text: string };

/** j***@gmail.com: enough to recognise the address in logs without storing the whole thing. */
function maskEmail(address: string) {
  const [local = "", domain = ""] = address.split("@");
  return `${local.slice(0, 1)}***@${domain}`;
}

export async function sendMail(input: SendInput) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const from = process.env.EMAIL_FROM || "Town Port <no-reply@localhost>";
  const to = maskEmail(input.to);
  // Only whether each setting exists is logged, never the values of the user name, password or key.
  const config = { host: host || "(missing)", port, user: process.env.SMTP_USER ? "set" : "(missing)", pass: process.env.SMTP_PASS ? "set" : "(missing)", from };
  if (!host) {
    // on the live site a missing mail setting must fail loudly, not pretend the email was sent
    console.error("[mail] NOT SENT: SMTP_HOST is not set", { to, subject: input.subject, config });
    if (process.env.NODE_ENV === "production") throw new Error("Email is not configured: set SMTP_HOST, SMTP_USER, SMTP_PASS and EMAIL_FROM");
    console.log("\n[mail:dev] To:", input.to);
    console.log("[mail:dev] Subject:", input.subject);
    console.log("[mail:dev] Body:\n", input.text, "\n");
    return { delivered: false, logged: true };
  }
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  const started = Date.now();
  console.log("[mail] sending", { to, subject: input.subject, config });
  try {
    const info = await transporter.sendMail({ from, to: input.to, subject: input.subject, html: input.html, text: input.text });
    console.log("[mail] sent", { to, subject: input.subject, ms: Date.now() - started, messageId: info.messageId, accepted: info.accepted?.length, rejected: info.rejected, response: info.response });
    if (info.rejected?.length) console.error("[mail] REJECTED by the mail server", { to, rejected: info.rejected, response: info.response });
    return { delivered: true, logged: false };
  } catch (error) {
    const err = error as NodeJS.ErrnoException & { responseCode?: number; response?: string; command?: string };
    console.error("[mail] FAILED", { to, subject: input.subject, ms: Date.now() - started, code: err.code, command: err.command, responseCode: err.responseCode, response: err.response, message: err.message, config });
    throw error;
  }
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
